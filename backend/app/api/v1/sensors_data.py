from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import text
from datetime import datetime, timedelta
import random
from app.database import get_db

router = APIRouter(prefix="/sensors", tags=["sensors-data"])

# Datos persistentes en memoria del servidor
sensors_data_store = {}

@router.get("/data")
def get_sensors_data(db: Session = Depends(get_db)):
    """Devuelve datos de sensores con persistencia, basado en sensores de la base de datos."""
    global sensors_data_store
    
    # 🔹 Obtener sensores activos desde la base de datos
    query = text("""
        SELECT s.sensor_id, s.name, s.tag_address, s.location, s.unit, s.active,
               st.sensor_type_id, st.code AS sensor_type_code, st.description AS sensor_type_desc
        FROM sensor s
        LEFT JOIN sensor_type st ON s.sensor_type_id = st.sensor_type_id
        WHERE s.active = true
        ORDER BY s.sensor_id
    """)
    result = db.execute(query)
    db_sensors = [dict(row) for row in result.mappings().all()]
    
    # 🔹 Si no hay sensores, retornar objeto vacío
    if not db_sensors:
        return {}
    
    now = datetime.now()
    response_data = {}
    
    for sensor in db_sensors:
        sensor_name = sensor["name"]
        sensor_type = sensor["sensor_type_code"]  # TEMP, HUM, HYBRID
        
        # Inicializar datos del sensor si no existen
        if sensor_name not in sensors_data_store:
            if sensor_type == "TEMP":
                sensors_data_store[sensor_name] = {
                    "base_value": random.uniform(20, 30),
                    "last_update": None,
                    "readings": []
                }
            elif sensor_type == "HUM":
                sensors_data_store[sensor_name] = {
                    "base_value": random.uniform(40, 80),
                    "last_update": None,
                    "readings": []
                }
            else:  # HYBRID
                sensors_data_store[sensor_name] = {
                    "base_temp": random.uniform(20, 30),
                    "base_humidity": random.uniform(40, 80),
                    "last_update": None,
                    "readings": []
                }
        
        sensor_data = sensors_data_store[sensor_name]
        
        # Si es la primera vez o han pasado más de 5 minutos, regenerar datos base
        if (sensor_data["last_update"] is None or 
            now - sensor_data["last_update"] > timedelta(minutes=5)):
            
            # Generar nuevos datos para los últimos 10 minutos
            readings = []
            for i in range(10):
                timestamp = now - timedelta(minutes=9 - i)
                
                if sensor_type == "TEMP":
                    variation = random.uniform(-0.3, 0.3)
                    value = round(sensor_data["base_value"] + variation + (i * 0.05), 1)
                    readings.append({
                        "time": timestamp.strftime("%H:%M"),
                        "value": value,
                        "timestamp": timestamp.isoformat()
                    })
                    
                elif sensor_type == "HUM":
                    variation = random.uniform(-1, 1)
                    value = round(sensor_data["base_value"] + variation - (i * 0.3), 1)
                    readings.append({
                        "time": timestamp.strftime("%H:%M"),
                        "value": value,
                        "timestamp": timestamp.isoformat()
                    })
                    
                else:  # HYBRID
                    temp_variation = random.uniform(-0.3, 0.3)
                    hum_variation = random.uniform(-1, 1)
                    temp_value = round(sensor_data["base_temp"] + temp_variation + (i * 0.05), 1)
                    hum_value = round(sensor_data["base_humidity"] + hum_variation - (i * 0.3), 1)
                    readings.append({
                        "time": timestamp.strftime("%H:%M"),
                        "value1": temp_value,
                        "value2": hum_value,
                        "timestamp": timestamp.isoformat()
                    })
            
            sensor_data["readings"] = readings
            sensor_data["last_update"] = now
            
        else:
            # Actualizar solo el último punto con pequeña variación
            if sensor_data["readings"]:
                readings = sensor_data["readings"].copy()
                last_reading = readings[-1]
                
                if sensor_type == "TEMP":
                    new_value = last_reading["value"] + random.uniform(-0.1, 0.1)
                    new_value = max(20, min(30, new_value))  # Rango razonable
                    readings[-1] = {
                        "time": now.strftime("%H:%M"),
                        "value": round(new_value, 1),
                        "timestamp": now.isoformat()
                    }
                    
                elif sensor_type == "HUM":
                    new_value = last_reading["value"] + random.uniform(-0.5, 0.5)
                    new_value = max(35, min(80, new_value))  # Rango razonable
                    readings[-1] = {
                        "time": now.strftime("%H:%M"),
                        "value": round(new_value, 1),
                        "timestamp": now.isoformat()
                    }
                    
                else:  # HYBRID
                    new_temp = last_reading["value1"] + random.uniform(-0.1, 0.1)
                    new_humidity = last_reading["value2"] + random.uniform(-0.5, 0.5)
                    
                    # Mantener rangos razonables
                    new_temp = max(20, min(30, new_temp))
                    new_humidity = max(35, min(80, new_humidity))
                    
                    readings[-1] = {
                        "time": now.strftime("%H:%M"),
                        "value1": round(new_temp, 1),
                        "value2": round(new_humidity, 1),
                        "timestamp": now.isoformat()
                    }
                
                sensor_data["readings"] = readings
        
        # Preparar respuesta para el frontend
        sensor_info = {
            "sensor_id": sensor["sensor_id"],
            "name": sensor["name"],
            "type": sensor_type,
            "tag": sensor["tag_address"],
            "location": sensor["location"],
            "unit": sensor["unit"],
            "active": sensor["active"]
        }
        
        # Adaptar readings al formato que espera el frontend
        formatted_readings = []
        for reading in sensor_data["readings"]:
            if sensor_type == "TEMP" or sensor_type == "HUM":
                formatted_readings.append({
                    "time": reading["time"],
                    "value": reading["value"],
                    "timestamp": reading["timestamp"]
                })
            else:  # HYBRID
                formatted_readings.append({
                    "time": reading["time"],
                    "value1": reading["value1"],
                    "value2": reading["value2"],
                    "temperature": reading["value1"],  # Para compatibilidad
                    "humidity": reading["value2"],     # Para compatibilidad
                    "timestamp": reading["timestamp"]
                })
        
        response_data[sensor_name] = {
            "sensor_info": sensor_info,
            "readings": formatted_readings
        }
    
    return response_data

@router.get("/active")
def get_active_sensors(db: Session = Depends(get_db)):
    """Devuelve solo la lista de sensores activos para verificación."""
    query = text("""
        SELECT s.sensor_id, s.name, s.tag_address, s.location, s.unit,
               st.code AS sensor_type_code, st.description AS sensor_type_desc
        FROM sensor s
        LEFT JOIN sensor_type st ON s.sensor_type_id = st.sensor_type_id
        WHERE s.active = true
        ORDER BY s.sensor_id
    """)
    result = db.execute(query)
    sensors = [dict(row) for row in result.mappings().all()]
    return sensors

@router.post("/reset")
async def reset_sensors_data():
    """Forzar reset de los datos de sensores (para testing)"""
    global sensors_data_store
    sensors_data_store = {}
    return {"message": "Datos de sensores reseteados - Se generarán nuevos datos en la próxima consulta"}