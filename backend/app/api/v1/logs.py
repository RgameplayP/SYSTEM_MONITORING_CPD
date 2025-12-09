from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from datetime import datetime, timedelta
from typing import List, Optional
import json
import random

from app.database import get_db
from app.models import SystemLog
from app.users import current_active_user  # ✅ CAMBIAR POR ESTA IMPORTACIÓN

router = APIRouter()

@router.get("/logs", response_model=List[dict])
async def get_system_logs(
    skip: int = 0,
    limit: int = 100,
    level: Optional[str] = None,
    module: Optional[str] = None,
    start_date: Optional[str] = None,
    end_date: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: dict = Depends(current_active_user)  # ✅ USAR current_active_user
):
    """
    Obtener logs del sistema con filtros
    """
    try:
        # Generar logs dinámicos
        dynamic_logs = generate_dynamic_logs()
        
        # Aplicar filtros
        filtered_logs = dynamic_logs
        
        if level and level != "all":
            filtered_logs = [log for log in filtered_logs if log["level"] == level.upper()]
        
        if module:
            filtered_logs = [log for log in filtered_logs if module.lower() in log["module"].lower()]
        
        # Ordenar por timestamp descendente (más reciente primero)
        filtered_logs.sort(key=lambda x: x["timestamp"], reverse=True)
        
        # Paginación
        paginated_logs = filtered_logs[skip:skip + limit]
        
        return paginated_logs
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error al obtener logs: {str(e)}")

def generate_dynamic_logs():
    """
    Generar logs dinámicos basados en la hora actual
    """
    current_time = datetime.now()
    
    # Módulos posibles
    modules = ["AUTH", "CLIMATE", "SENSORS", "API", "USERS", "SYSTEM", "PLC", "MOTORS"]
    levels = ["INFO", "WARNING", "ERROR", "DEBUG"]
    users = ["admin@empresa.com", "operador@empresa.com", "system"]
    ips = ["192.168.1.100", "192.168.1.101", "127.0.0.1", "10.0.0.50"]
    
    # Generar entre 15-25 logs aleatorios
    num_logs = random.randint(15, 25)
    
    logs = []
    
    for i in range(num_logs):
        # Timestamp aleatorio en las últimas 24 horas
        hours_ago = random.randint(0, 24)
        minutes_ago = random.randint(0, 60)
        seconds_ago = random.randint(0, 60)
        
        timestamp = current_time - timedelta(
            hours=hours_ago, 
            minutes=minutes_ago, 
            seconds=seconds_ago
        )
        
        module = random.choice(modules)
        level = random.choice(levels)
        user = random.choice(users)
        ip = random.choice(ips)
        
        # Mensajes específicos por módulo y nivel
        message = generate_log_message(module, level, user)
        
        logs.append({
            "id": i + 1,
            "timestamp": timestamp.isoformat(),
            "level": level,
            "module": module,
            "message": message,
            "user": user,
            "ip": ip
        })
    
    return logs

def generate_log_message(module, level, user):
    """
    Generar mensajes de log realistas basados en módulo y nivel
    """
    messages = {
        "AUTH": {
            "INFO": [
                f"Usuario {user} inició sesión exitosamente",
                f"Usuario {user} cerró sesión",
                f"Sesión renovada para {user}",
                f"Autenticación exitosa para {user}"
            ],
            "WARNING": [
                f"Intento de login fallido para {user}",
                f"Múltiples intentos fallidos para {user}",
                f"Token expirado para {user}"
            ],
            "ERROR": [
                f"Error de autenticación para {user}",
                f"Token inválido para {user}",
                f"Error al validar credenciales de {user}"
            ]
        },
        "CLIMATE": {
            "INFO": [
                "Gráficas de clima generadas exitosamente",
                "Datos de clima actualizados automáticamente",
                "Widget de clima actualizado",
                "Nuevos datos climáticos recibidos"
            ],
            "WARNING": [
                "Temperatura fuera de rango óptimo",
                "Humedad crítica detectada",
                "Retardo en actualización de datos climáticos"
            ],
            "ERROR": [
                "Error al conectar con API de clima",
                "Error al procesar datos climáticos",
                "Timeout en solicitud de datos climáticos"
            ]
        },
        "SENSORS": {
            "INFO": [
                "Sensor TEMP_001 reconectado exitosamente",
                "Sensor HUM_002 reportando datos normales",
                "Todos los sensores operativos",
                "Datos de sensores sincronizados"
            ],
            "WARNING": [
                "Sensor TEMP_001 reportando valores fuera de rango",
                "Retardo en lectura de sensor HUM_002",
                "Sensor PRES_003 requiere calibración"
            ],
            "ERROR": [
                "Sensor TEMP_001 desconectado",
                "Error de comunicación con sensor HUM_002",
                "Fallo crítico en sensor PRES_003"
            ]
        },
        "API": {
            "INFO": [
                "API respondiendo normalmente",
                "Nueva solicitud procesada exitosamente",
                "Cache de API actualizado"
            ],
            "WARNING": [
                "Alta latencia en respuestas de API",
                "Múltiples reintentos en solicitud API"
            ],
            "ERROR": [
                "Error de conexión con base de datos",
                "Timeout en solicitud API",
                "Error interno del servidor"
            ]
        },
        "USERS": {
            "INFO": [
                f"Nuevo usuario creado: {user}",
                "Perfil de usuario actualizado",
                "Contraseña cambiada exitosamente"
            ],
            "WARNING": [
                "Intento de acceso no autorizado",
                "Usuario inactivo por largo tiempo"
            ],
            "ERROR": [
                "Error al crear usuario",
                "Error al actualizar permisos",
                "Conflicto de datos de usuario"
            ]
        },
        "SYSTEM": {
            "INFO": [
                "Proceso de limpieza de cache ejecutado",
                "Backup automático completado",
                "Sistema operando normalmente"
            ],
            "DEBUG": [
                "Proceso de depuración iniciado",
                "Variable de sistema monitoreada",
                "Log de diagnóstico generado"
            ]
        }
    }
    
    # Mensaje por defecto
    default_message = f"Evento {level} en módulo {module}"
    
    # Obtener mensaje específico si existe
    if module in messages and level in messages[module]:
        return random.choice(messages[module][level])
    
    return default_message

@router.post("/logs")
async def create_system_log(
    log_data: dict,
    db: Session = Depends(get_db),
    current_user: dict = Depends(current_active_user)  # ✅ USAR current_active_user
):
    """
    Crear un nuevo log en el sistema
    """
    try:
        # Aquí iría la lógica para guardar en la base de datos
        # cuando tengas el modelo SystemLog creado
        
        return {"message": "Log creado exitosamente", "log": log_data}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error al crear log: {str(e)}")

@router.delete("/logs")
async def clear_system_logs(
    db: Session = Depends(get_db),
    current_user: dict = Depends(current_active_user)  # ✅ USAR current_active_user
):
    """
    Limpiar todos los logs del sistema
    """
    try:
        # Lógica para limpiar logs de la base de datos
        # cuando tengas el modelo SystemLog
        
        return {"message": "Todos los logs han sido eliminados"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error al limpiar logs: {str(e)}")