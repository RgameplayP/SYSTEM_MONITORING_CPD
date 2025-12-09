from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, selectinload, joinedload
from sqlalchemy import select, func, desc
from fpdf import FPDF
from datetime import datetime, timezone, timedelta
import pytz
import random
from io import BytesIO
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
import matplotlib.pyplot as plt
import matplotlib.dates as mdates
import numpy as np
import os
import tempfile

# Agrega estas importaciones al inicio del archivo si no las tienes
import pandas as pd
import json

from app.database import get_db
from app.models import User, PLC, Motor, Sensor, SensorType, SystemLog, EnvironmentReading


router = APIRouter(prefix="/reports", tags=["Reports"])

# Modelo Pydantic para los datos climáticos
class WeatherData(BaseModel):
    weather_condition: str = None
    temperature: float = None
    location: str = None
    humidity: float = None
    wind_speed: float = None
    feels_like: float = None
    current_time: str = None
    system_temperature: float = None
    system_humidity: float = None

def analyze_cpd_alerts(temperature, humidity):
    """Analiza las condiciones del CPD y genera alertas basadas en temperatura y humedad"""
    alerts = []
    
    # Análisis de TEMPERATURA del CPD
    if temperature is not None:
        if temperature >= 35:
            alerts.append({
                'type': 'CRITICA',
                'icon': '[FUEGO]',
                'message': f'Temperatura del CPD EXTREMA - {temperature}°C - Riesgo de daño a equipos',
                'severity': 'ALTA'
            })
        elif temperature >= 30:
            alerts.append({
                'type': 'ALERTA',
                'icon': '[TERMOMETRO]',
                'message': f'Temperatura del CPD ALTA - {temperature}°C - Verificar sistemas de refrigeracion',
                'severity': 'MEDIA'
            })
        elif temperature >= 25:
            alerts.append({
                'type': 'AVISO',
                'icon': '[ADVERTENCIA]',
                'message': f'Temperatura del CPD en aumento - {temperature}°C - Monitorear',
                'severity': 'BAJA'
            })
        elif temperature <= 15:
            alerts.append({
                'type': 'AVISO',
                'icon': '[NIEVE]',
                'message': f'Temperatura del CPD BAJA - {temperature}°C - Verificar calefaccion',
                'severity': 'BAJA'
            })
        elif 22 <= temperature <= 24:
            alerts.append({
                'type': 'OPTIMA',
                'icon': '[OK]',
                'message': f'Temperatura del CPD OPTIMA - {temperature}°C - Condiciones ideales',
                'severity': 'NINGUNA'
            })
        else:
            # Para temperaturas entre 16-21°C y 25-29°C que no están en rangos específicos
            alerts.append({
                'type': 'INFO',
                'icon': '[TERMOMETRO]',
                'message': f'Temperatura del CPD: {temperature}°C - Dentro de parametros normales',
                'severity': 'NINGUNA'
            })
    
    # Análisis de HUMEDAD del CPD
    if humidity is not None:
        if humidity >= 80:
            alerts.append({
                'type': 'CRITICA',
                'icon': '[AGUA]',
                'message': f'Humedad del CPD EXTREMA - {humidity}% - Riesgo de condensacion',
                'severity': 'ALTA'
            })
        elif humidity >= 70:
            alerts.append({
                'type': 'ALERTA',
                'icon': '[GOTA]',
                'message': f'Humedad del CPD ALTA - {humidity}% - Riesgo de humedad',
                'severity': 'MEDIA'
            })
        elif humidity >= 60:
            alerts.append({
                'type': 'AVISO',
                'icon': '[AGUA]',
                'message': f'Humedad del CPD en aumento - {humidity}% - Monitorear',
                'severity': 'BAJA'
            })
        elif humidity <= 30:
            alerts.append({
                'type': 'ALERTA',
                'icon': '[DESIERTO]',
                'message': f'Humedad del CPD MUY BAJA - {humidity}% - Riesgo de estatica',
                'severity': 'MEDIA'
            })
        elif humidity <= 40:
            alerts.append({
                'type': 'AVISO',
                'icon': '[CACTUS]',
                'message': f'Humedad del CPD BAJA - {humidity}% - Considerar humidificador',
                'severity': 'BAJA'
            })
        elif 40 <= humidity <= 60:
            alerts.append({
                'type': 'OPTIMA',
                'icon': '[OK]',
                'message': f'Humedad del CPD OPTIMA - {humidity}% - Condiciones ideales',
                'severity': 'NINGUNA'
            })
        else:
            # Para humedades entre 41-59% que no están en rangos específicos
            alerts.append({
                'type': 'INFO',
                'icon': '[AGUA]',
                'message': f'Humedad del CPD: {humidity}% - Dentro de parametros normales',
                'severity': 'NINGUNA'
            })
    
    # Resumen del estado del CPD
    if temperature is not None and humidity is not None:
        alerts.append({
            'type': 'INFO',
            'icon': '[ESTADISTICAS]',
            'message': f'Estado CPD: {temperature}°C | {humidity}% - Monitoreo activo',
            'severity': 'NINGUNA'
        })
    
    return alerts

def get_system_logs(session: Session, limit: int = 50):
    """Obtiene logs del sistema (simulados o reales)"""
    # En una implementación real, esto vendría de una tabla de logs
    # Por ahora simulamos logs basados en el estado del sistema
    
    logs = []
    
    # Consultar estadísticas para generar logs realistas
    users_count = session.execute(select(func.count(User.id))).scalar()
    sensors_count = session.execute(select(func.count(Sensor.sensor_id))).scalar()
    active_sensors_count = session.execute(select(func.count(Sensor.sensor_id)).where(Sensor.active == True)).scalar()
    plcs_count = session.execute(select(func.count(PLC.plc_id))).scalar()
    
    # Logs simulados basados en el estado actual
    tz = pytz.timezone('America/La_Paz')
    now = datetime.now(tz)
    
    # Log de inicio del sistema
    logs.append({
        'timestamp': now - timedelta(minutes=120),
        'level': 'INFO',
        'module': 'SYSTEM',
        'message': 'Sistema de monitoreo inicializado correctamente'
    })
    
    # Log de usuarios
    logs.append({
        'timestamp': now - timedelta(minutes=115),
        'level': 'INFO',
        'module': 'AUTH',
        'message': f'{users_count} usuarios cargados en el sistema'
    })
    
    # Log de sensores
    if active_sensors_count < sensors_count:
        logs.append({
            'timestamp': now - timedelta(minutes=110),
            'level': 'WARNING',
            'module': 'SENSORS',
            'message': f'{sensors_count - active_sensors_count} sensores inactivos detectados'
        })
    else:
        logs.append({
            'timestamp': now - timedelta(minutes=110),
            'level': 'INFO',
            'module': 'SENSORS',
            'message': f'Todos los {sensors_count} sensores operativos'
        })
    
    # Log de PLCs
    logs.append({
        'timestamp': now - timedelta(minutes=105),
        'level': 'INFO',
        'module': 'PLCS',
        'message': f'{plcs_count} dispositivos PLC configurados'
    })
    
    # Logs de monitoreo reciente (últimos 10 minutos)
    for i in range(10, 0, -2):
        log_time = now - timedelta(minutes=i)
        logs.append({
            'timestamp': log_time,
            'level': 'INFO',
            'module': 'MONITORING',
            'message': f'Lectura de sensores completada - Ciclo #{random.randint(1000, 9999)}'
        })
    
    # Ordenar logs por timestamp (más reciente primero)
    logs.sort(key=lambda x: x['timestamp'], reverse=True)
    
    return logs[:limit]

def safe_text(text):
    """Convierte texto a formato seguro para latin-1"""
    if text is None:
        return ""
    
    # Reemplazar caracteres problemáticos y emojis
    replacements = {
        '•': '-',      # Bullet point por guión
        '–': '-',      # Dash por guión
        '—': '-',      # Em dash por guión
        '´': "'",      # Acento agudo por comilla simple
        '`': "'",      # Acento grave por comilla simple
        '“': '"',      # Comilla izquierda por comilla normal
        '”': '"',      # Comilla derecha por comilla normal
        'ñ': 'n',      # eñe por n
        'á': 'a',      # tildes
        'é': 'e',
        'í': 'i', 
        'ó': 'o',
        'ú': 'u',
        'Á': 'A',
        'É': 'E',
        'Í': 'I',
        'Ó': 'O',
        'Ú': 'U',
        '°': '°',      # Mantener grado
        '🌤️': '[Parcialmente nublado]',
        '☀️': '[Soleado]',
        '🌧️': '[Lluvioso]',
        '⛅': '[Nublado]',
        '💧': '[Humedad]',
        '🌬️': '[Viento]',
        '🌡️': '[Sensacion]',
        '📱': '[Actualizado]',
        '📍': '[Ubicacion]',
        '🕒': '[Hora]',
        '🔥': '[FUEGO]',
        '🌡️': '[TERMOMETRO]',
        '⚠️': '[ADVERTENCIA]',
        '❄️': '[NIEVE]',
        '✅': '[OK]',
        '💧': '[AGUA]',
        '💦': '[GOTA]',
        '🏜️': '[DESIERTO]',
        '🌵': '[CACTUS]',
        '📊': '[GRAFICA]',
        '📋': '[LOGS]',
        '🚨': '[ALERTA]',
        '📈': '[TENDENCIA]',
        '🌡️': '[TEMPERATURA]',
        '💧': '[HUMEDAD]',
        '📡': '[SENSOR]',
        '✅': '[OK]',
        '❌': '[ERROR]',
        'ℹ️': '[INFO]',
        '📄': '[PDF]',
        '📊': '[EXCEL]',
        '💡': '[IDEA]',
        '📍': '[UBICACION]',
        '📊': '[ESTADISTICAS]'
    }
    
    safe_text = str(text)
    for char, replacement in replacements.items():
        safe_text = safe_text.replace(char, replacement)
    
    # Asegurar encoding latin-1
    try:
        return safe_text.encode('latin-1', 'replace').decode('latin-1')
    except:
        return safe_text.encode('utf-8', 'replace').decode('latin-1', 'replace')

def check_background_image():
    """Verifica si la imagen de fondo existe"""
    background_path = "app/public/Logo_Data_Center.png"
    if os.path.exists(background_path):
        print(f"✓ Imagen de fondo encontrada: {background_path}")
        return True
    else:
        print(f"⚠ Imagen de fondo NO encontrada: {background_path}")
        # Listar archivos en el directorio para debug
        try:
            dir_path = "app/public/"
            if os.path.exists(dir_path):
                files = os.listdir(dir_path)
                print(f"Archivos en {dir_path}: {files}")
        except Exception as e:
            print(f"Error listando archivos: {e}")
        return False

class PDFReport(FPDF):
    def __init__(self):
        super().__init__()
        # Configurar márgenes para dejar espacio para el fondo
        self.set_auto_page_break(auto=True, margin=15)
        self.set_margins(left=15, top=20, right=15)
        
    def header(self):
        # Solo el título principal, sin fecha ni subtítulo
        self.set_font('Arial', 'B', 16)
        self.set_text_color(0, 0, 0)  # Texto negro simple
        self.cell(0, 10, safe_text('SISTEMA DE MONITOREO INDUSTRIAL'), 0, 1, 'C')
        self.ln(10)  # Espacio después del título

    def footer(self):
        # Pie de página
        self.set_y(-15)
        self.set_font('Arial', '', 8)
        self.set_text_color(0, 0, 0)  # Texto negro simple
        self.cell(0, 10, safe_text(f'Pagina {self.page_no()}'), 0, 0, 'C')
    
    def add_background(self):   
        """Añade imagen de fondo más grande y centrada en CADA página"""
        try:
            # Ruta a tu imagen
            background_path = "app/public/Logo_Data_Center.png"
            
            if os.path.exists(background_path):
                # Tamaño más grande (60% del ancho de la página)
                bg_width = self.w * 0.6
                bg_height = bg_width * 0.9  # Mantener proporción
                
                # Posición centrada exactamente en el medio
                x = (self.w - bg_width) / 2
                y = (self.h - bg_height) / 2
                
                try:
                    # Intentar usar PIL para crear versión semitransparente
                    from PIL import Image, ImageEnhance
                
                    # Abrir la imagen original
                    original_img = Image.open(background_path)
                    
                    # Crear una versión semitransparente (50% de opacidad)
                    # Convertir a RGBA si no lo está
                    if original_img.mode != 'RGBA':
                        original_img = original_img.convert('RGBA')
                    
                    # Aplicar transparencia (alpha = 128 de 255, aproximadamente 50%)
                    transparent_img = original_img.copy()
                    alpha = transparent_img.split()[3]
                    alpha = alpha.point(lambda p: p * 0.5)  # 50% de opacidad
                    transparent_img.putalpha(alpha)
                    
                    # Guardar temporalmente la imagen semitransparente
                    temp_dir = tempfile.gettempdir()
                    temp_bg_path = os.path.join(temp_dir, "transparent_bg_temp.png")
                    transparent_img.save(temp_bg_path, "PNG")
                    
                    # Usar la imagen semitransparente
                    self.image(temp_bg_path, x=x, y=y, w=bg_width, h=bg_height)
                    
                    # Limpiar archivo temporal después de usarlo
                    try:
                        os.remove(temp_bg_path)
                    except:
                        pass
                    
                    if self.page_no() == 1:
                        print("✓ Imagen de fondo SEMITRANSPARENTE añadida al PDF")
                except ImportError:
                    # Fallback: usar imagen original si PIL no está disponible
                    self.image(background_path, x=x, y=y, w=bg_width, h=bg_height)
                    if self.page_no() == 1:
                        print("✓ Imagen de fondo añadida (PIL no disponible)")
            else:
                if self.page_no() == 1:
                    print(f"⚠ Imagen de fondo no encontrada en: {background_path}")
        except Exception as e:
            if self.page_no() == 1:
                print(f"❌ Error añadiendo fondo: {str(e)}")
    
    def add_page(self, orientation=''):
        """Sobrescribir add_page para incluir el fondo"""
        super().add_page(orientation)
        # Añadir el fondo explícitamente después de crear la página
        self.add_background()
        # Restaurar posición Y después del fondo
        self.set_y(30)
    
    def chapter_title(self, title):
        # Título simple sin fondo de color
        self.set_font('Arial', 'B', 14)
        self.set_text_color(0, 0, 0)  # Texto negro
        self.cell(0, 10, safe_text(title), 0, 1, 'L')
        self.ln(5)
    
    def chapter_body(self, lines):
        # Contenido simple sin fondo de color
        self.set_font('Arial', '', 12)
        self.set_text_color(0, 0, 0)  # Texto negro
        
        for line in lines:
            if isinstance(line, tuple):
                # Para líneas con formato especial (etiqueta: valor)
                self.set_font('Arial', 'B', 12)
                self.cell(50, 8, safe_text(line[0]))
                self.set_font('Arial', '', 12)
                self.cell(0, 8, safe_text(line[1]), 0, 1)
            else:
                # Para líneas normales
                self.multi_cell(0, 8, safe_text(line))
        self.ln(5)
    
    def safe_bullet_list(self, items):
        """Crea una lista simple sin fondo de color"""
        self.set_font('Arial', '', 11)
        self.set_text_color(0, 0, 0)  # Texto negro
        
        for item in items:
            self.cell(0, 6, safe_text(f"- {item}"), 0, 1)
    
    def add_chart_image(self, image_path, title, width=180):
        """Añade una imagen de gráfica al PDF con verificación de existencia"""
        try:
            if os.path.exists(image_path):
                self.ln(5)
                
                # Título simple sin fondo de color
                self.set_font('Arial', 'B', 12)
                self.set_text_color(0, 0, 0)  # Texto negro
                self.cell(0, 8, safe_text(title), 0, 1, 'L')
                self.ln(2)
                
                self.image(image_path, x=15, w=width)
                self.ln(5)
                return True
            else:
                print(f"Archivo de gráfica no encontrado: {image_path}")
                self.set_font('Arial', '', 10)
                self.set_text_color(0, 0, 0)  # Texto negro
                self.cell(0, 8, safe_text(f"Grafica no disponible: {title}"), 0, 1)
                return False
        except Exception as e:
            print(f"Error añadiendo gráfica {title}: {str(e)}")
            self.set_font('Arial', '', 10)
            self.set_text_color(0, 0, 0)  # Texto negro
            self.cell(0, 8, safe_text(f"Error mostrando grafica: {title}"), 0, 1)
            return False

    def add_alerts_section(self, alerts, title="ALERTAS DEL SISTEMA CPD"):
        """Añade una sección de alertas del sistema CPD"""
        self.chapter_title(title)
        
        if not alerts:
            self.set_font('Arial', 'I', 11)
            self.set_text_color(0, 128, 0)  # Verde
            self.cell(0, 8, safe_text('[OK] No hay alertas activas - Sistema operando normalmente'), 0, 1)
            self.ln(5)
            return
        
        # Contador de alertas por tipo
        critical_count = len([a for a in alerts if a['type'] == 'CRITICA'])
        alert_count = len([a for a in alerts if a['type'] == 'ALERTA'])
        warning_count = len([a for a in alerts if a['type'] == 'AVISO'])
        optimal_count = len([a for a in alerts if a['type'] == 'OPTIMA'])
        info_count = len([a for a in alerts if a['type'] == 'INFO'])
        
        # Resumen de alertas
        summary_lines = []
        if critical_count > 0:
            summary_lines.append(f'CRITICAS: {critical_count}')
        if alert_count > 0:
            summary_lines.append(f'ALERTAS: {alert_count}')
        if warning_count > 0:
            summary_lines.append(f'AVISOS: {warning_count}')
        if optimal_count > 0:
            summary_lines.append(f'OPTIMAS: {optimal_count}')
        if info_count > 0:
            summary_lines.append(f'INFORMACION: {info_count}')
        
        if summary_lines:
            self.set_font('Arial', 'B', 11)
            self.set_text_color(0, 0, 0)  # Negro
            self.cell(0, 8, safe_text(f'Resumen: {", ".join(summary_lines)}'), 0, 1)
            self.ln(3)
        
        # Lista de alertas detalladas
        for alert in alerts:
            # Determinar color según severidad
            if alert['type'] == 'CRITICA':
                self.set_text_color(220, 0, 0)  # Rojo
            elif alert['type'] == 'ALERTA':
                self.set_text_color(255, 140, 0)  # Naranja
            elif alert['type'] == 'AVISO':
                self.set_text_color(255, 165, 0)  # Amarillo/naranja
            elif alert['type'] == 'OPTIMA':
                self.set_text_color(0, 128, 0)  # Verde
            else:  # INFO
                self.set_text_color(0, 0, 128)  # Azul
            
            # Icono y tipo
            self.set_font('Arial', 'B', 11)
            self.cell(0, 7, safe_text(f"{alert['icon']} {alert['type']}"), 0, 1)
            
            # Mensaje
            self.set_font('Arial', '', 10)
            self.multi_cell(0, 6, safe_text(f"   {alert['message']}"))
            
            # Severidad
            if alert['severity'] != 'NINGUNA':
                self.set_font('Arial', 'I', 9)
                self.cell(0, 6, safe_text(f"   Severidad: {alert['severity']}"), 0, 1)
            
            self.ln(2)
        
        self.set_text_color(0, 0, 0)  # Restaurar color negro
        self.ln(5)

    def add_logs_section(self, logs, title="LOGS DEL SISTEMA"):
        """Añade una sección de logs del sistema"""
        self.chapter_title(title)
        
        if not logs:
            self.set_font('Arial', 'I', 11)
            self.cell(0, 8, safe_text('No hay logs disponibles'), 0, 1)
            self.ln(5)
            return
        
        # Mostrar últimos 20 logs
        recent_logs = logs[:20]
        
        self.set_font('Arial', '', 9)
        
        for log in recent_logs:
            # Formatear timestamp
            if isinstance(log['timestamp'], datetime):
                timestamp_str = log['timestamp'].strftime("%H:%M:%S")
            else:
                timestamp_str = str(log['timestamp'])
            
            # Color según nivel
            if log['level'] == 'ERROR':
                self.set_text_color(220, 0, 0)  # Rojo
            elif log['level'] == 'WARNING':
                self.set_text_color(255, 140, 0)  # Naranja
            else:
                self.set_text_color(0, 0, 0)  # Negro
            
            # Línea de log
            log_line = f"[{timestamp_str}] [{log['level']:8}] [{log['module']:12}] {log['message']}"
            self.multi_cell(0, 5, safe_text(log_line))
            self.ln(1)
        
        self.set_text_color(0, 0, 0)  # Restaurar color negro
        
        # Información de total de logs
        if len(logs) > 20:
            self.ln(3)
            self.set_font('Arial', 'I', 9)
            self.cell(0, 6, safe_text(f'Mostrando 20 logs mas recientes de {len(logs)} totales'), 0, 1)
        
        self.ln(5)

def get_weather_condition(temperature, humidity):
    """Determina la condición climática basada en temperatura y humedad"""
    if temperature is None or humidity is None:
        # Generar datos aleatorios para simulación
        temp = random.uniform(15, 25)
        hum = random.randint(40, 60)
        
        if temp > 22:
            if hum > 70:
                return "Caluroso y humedo", temp, hum
            else:
                return "Soleado", temp, hum
        elif temp > 18:
            if hum > 80:
                return "Parcialmente nublado", temp, hum
            else:
                return "Agradable", temp, hum
        else:
            if hum > 85:
                return "Frio y humedo", temp, hum
            else:
                return "Frio", temp, hum
    
    if temperature > 25:
        if humidity > 70:
            return "Caluroso y humedo", temperature, humidity
        else:
            return "Soleado", temperature, humidity
    elif temperature > 15:
        if humidity > 80:
            return "Parcialmente nublado", temperature, humidity
        else:
            return "Agradable", temperature, humidity
    else:
        if humidity > 85:
            return "Frio y humedo", temperature, humidity
        else:
            return "Frio", temperature, humidity

def get_simulated_weather_data():
    """Genera datos climáticos simulados"""
    # Datos realistas para La Paz, Bolivia
    temperature = round(random.uniform(12, 18), 1)  # La Paz tiene clima frío
    humidity = random.randint(40, 60)
    wind_speed = round(random.uniform(8, 15), 1)
    
    # Determinar condición basada en temperatura y humedad
    if temperature > 16:
        if humidity > 55:
            condition = "Parcialmente nublado"
        else:
            condition = "Soleado"
    else:
        if humidity > 60:
            condition = "Nublado"
        else:
            condition = "Despejado"
    
    return {
        "temperature": temperature,
        "humidity": humidity,
        "wind_speed": wind_speed,
        "condition": condition,
        "feels_like": round(temperature - (wind_speed * 0.1), 1)  # Sensación térmica por viento
    }

def generate_simulated_charts(session: Session, output_dir: str = None):
    """Genera gráficas similares a las del frontend"""
    if output_dir is None:
        output_dir = tempfile.gettempdir()
    
    try:
        print("=== GENERANDO GRAFICAS SIMULADAS ===")
        
        tz = pytz.timezone('America/La_Paz')
        now = datetime.now(tz)
        
        # Generar datos simulados para los últimos 10 minutos (6 puntos)
        times = [now - timedelta(minutes=(10 - i*2)) for i in range(6)]
        time_labels = [t.strftime('%I:%M %p').replace('AM', 'a. m.').replace('PM', 'p. m.') for t in times]
        
        # Datos simulados para gráficas generales
        temp_values = [round(random.uniform(18, 28), 1) for _ in range(6)]
        hum_values = [random.randint(45, 75) for _ in range(6)]
        
        chart_paths = []
        
        # 1. Gráfica de Temperatura General (sin emojis)
        plt.figure(figsize=(10, 6))
        plt.plot(time_labels, temp_values, color='#ff7300', linewidth=3, marker='o', markersize=6)
        plt.title('Temperatura General (°C) - Ultimos 10 minutos', fontsize=14, fontweight='bold', pad=20)
        plt.xlabel('Hora')
        plt.ylabel('Temperatura (°C)')
        plt.grid(True, linestyle='--', alpha=0.7)
        plt.xticks(rotation=45)
        plt.tight_layout()
        
        temp_chart_path = os.path.join(output_dir, "temp_general_chart.png")
        plt.savefig(temp_chart_path, dpi=150, bbox_inches='tight', facecolor='white')
        plt.close()
        chart_paths.append(('Temperatura General (°C) - Ultimos 10 minutos', temp_chart_path))
        print(f"✓ Grafica de temperatura guardada: {temp_chart_path}")
        
        # 2. Gráfica de Humedad General (sin emojis)
        plt.figure(figsize=(10, 6))
        plt.plot(time_labels, hum_values, color='#007bff', linewidth=3, marker='o', markersize=6)
        plt.title('Humedad General (%) - Ultimos 10 minutos', fontsize=14, fontweight='bold', pad=20)
        plt.xlabel('Hora')
        plt.ylabel('Humedad (%)')
        plt.grid(True, linestyle='--', alpha=0.7)
        plt.ylim(0, 100)
        plt.xticks(rotation=45)
        plt.tight_layout()
        
        hum_chart_path = os.path.join(output_dir, "hum_general_chart.png")
        plt.savefig(hum_chart_path, dpi=150, bbox_inches='tight', facecolor='white')
        plt.close()
        chart_paths.append(('Humedad General (%) - Ultimos 10 minutos', hum_chart_path))
        print(f"✓ Grafica de humedad guardada: {hum_chart_path}")
        
        # 3. Gráficas de Sensores Individuales
        sensor_charts = []
        
        # Consultar sensores activos con joinedload para evitar N+1
        sensors_result = session.execute(
            select(Sensor)
            .options(
                joinedload(Sensor.sensor_type),
                joinedload(Sensor.plc)
            )
            .where(Sensor.active == True)
        )
        sensors = sensors_result.unique().scalars().all()
        
        print(f"Encontrados {len(sensors)} sensores activos para graficas")
        
        for sensor in sensors:
            print(f"Generando grafica para sensor: {sensor.name}")
            
            # Generar datos simulados para el sensor
            sensor_times = [now - timedelta(minutes=(10 - i*2)) for i in range(6)]
            sensor_time_labels = [t.strftime('%I:%M %p').replace('AM', 'a. m.').replace('PM', 'p. m.') for t in sensor_times]
            
            # Acceso seguro al tipo de sensor
            sensor_type_code = sensor.sensor_type.code if sensor.sensor_type else "UNKNOWN"
            
            if sensor_type_code == "TEMP":
                sensor_values = [round(random.uniform(20, 30), 1) for _ in range(6)]
                
                plt.figure(figsize=(10, 6))
                plt.plot(sensor_time_labels, sensor_values, color='#ff7300', linewidth=3, marker='o', markersize=6)
                plt.title(f'{sensor.name} - Temperatura ({sensor.unit})', fontsize=14, fontweight='bold', pad=20)
                plt.xlabel('Hora')
                plt.ylabel(f'Temperatura ({sensor.unit})')
                plt.grid(True, linestyle='--', alpha=0.7)
                plt.xticks(rotation=45)
                plt.tight_layout()
                
                sensor_chart_path = os.path.join(output_dir, f"sensor_{sensor.sensor_id}_temp.png")
                plt.savefig(sensor_chart_path, dpi=150, bbox_inches='tight', facecolor='white')
                plt.close()
                
                sensor_info = {
                    'name': sensor.name,
                    'type': sensor_type_code,
                    'tag': sensor.tag_address or "Sin tag",
                    'location': sensor.location or "Sin ubicacion",
                    'chart_path': sensor_chart_path,
                    'chart_type': 'Temperatura'
                }
                sensor_charts.append(sensor_info)
                print(f"✓ Grafica de temperatura para {sensor.name} guardada")
            
            elif sensor_type_code == "HUM":
                sensor_values = [random.randint(40, 80) for _ in range(6)]
                
                plt.figure(figsize=(10, 6))
                plt.plot(sensor_time_labels, sensor_values, color='#007bff', linewidth=3, marker='o', markersize=6)
                plt.title(f'{sensor.name} - Humedad ({sensor.unit})', fontsize=14, fontweight='bold', pad=20)
                plt.xlabel('Hora')
                plt.ylabel(f'Humedad ({sensor.unit})')
                plt.grid(True, linestyle='--', alpha=0.7)
                plt.ylim(0, 100)
                plt.xticks(rotation=45)
                plt.tight_layout()
                
                sensor_chart_path = os.path.join(output_dir, f"sensor_{sensor.sensor_id}_hum.png")
                plt.savefig(sensor_chart_path, dpi=150, bbox_inches='tight', facecolor='white')
                plt.close()
                
                sensor_info = {
                    'name': sensor.name,
                    'type': sensor_type_code,
                    'tag': sensor.tag_address or "Sin tag",
                    'location': sensor.location or "Sin ubicacion",
                    'chart_path': sensor_chart_path,
                    'chart_type': 'Humedad'
                }
                sensor_charts.append(sensor_info)
                print(f"✓ Grafica de humedad para {sensor.name} guardada")
            
            elif sensor_type_code == "HYBRID":
                temp_values = [round(random.uniform(20, 30), 1) for _ in range(6)]
                hum_values = [random.randint(40, 80) for _ in range(6)]
                
                fig, ax1 = plt.subplots(figsize=(10, 6))
                
                color_temp = '#ff7300'
                ax1.set_xlabel('Hora')
                ax1.set_ylabel('Temperatura (°C)', color=color_temp)
                line1 = ax1.plot(sensor_time_labels, temp_values, color=color_temp, linewidth=3, marker='o', markersize=6, label='Temperatura')
                ax1.tick_params(axis='y', labelcolor=color_temp)
                
                ax2 = ax1.twinx()
                color_hum = '#007bff'
                ax2.set_ylabel('Humedad (%)', color=color_hum)
                line2 = ax2.plot(sensor_time_labels, hum_values, color=color_hum, linewidth=3, marker='s', markersize=6, label='Humedad')
                ax2.tick_params(axis='y', labelcolor=color_hum)
                ax2.set_ylim(0, 100)
                
                # Combinar leyendas
                lines = line1 + line2
                labels = [l.get_label() for l in lines]
                ax1.legend(lines, labels, loc='upper left')
                
                plt.title(f'{sensor.name} - Temperatura y Humedad', fontsize=14, fontweight='bold', pad=20)
                plt.grid(True, linestyle='--', alpha=0.7)
                plt.xticks(rotation=45)
                fig.tight_layout()
                
                sensor_chart_path = os.path.join(output_dir, f"sensor_{sensor.sensor_id}_hybrid.png")
                plt.savefig(sensor_chart_path, dpi=150, bbox_inches='tight', facecolor='white')
                plt.close()
                
                sensor_info = {
                    'name': sensor.name,
                    'type': sensor_type_code,
                    'tag': sensor.tag_address or "Sin tag",
                    'location': sensor.location or "Sin ubicacion",
                    'chart_path': sensor_chart_path,
                    'chart_type': 'Hibrido'
                }
                sensor_charts.append(sensor_info)
                print(f"✓ Grafica hibrida para {sensor.name} guardada")
        
        print(f"=== GRAFICAS GENERADAS: {len(chart_paths)} generales, {len(sensor_charts)} de sensores ===")
        return chart_paths, sensor_charts
        
    except Exception as e:
        print(f"❌ Error generando graficas simuladas: {str(e)}")
        import traceback
        print(f"Traceback: {traceback.format_exc()}")
        return [], []

@router.post("/generate-system-report")
def generate_system_report(
    weather_data: WeatherData = None,
    session: Session = Depends(get_db)
):
    try:
        print("=== INICIANDO GENERACION DE PDF ===")
        
        # Verificar imagen de fondo
        check_background_image()
        
        # Obtener hora local (Bolivia)
        tz = pytz.timezone('America/La_Paz')
        now_local = datetime.now(tz)
        
        # Consultas optimizadas con joinedload para evitar N+1
        print("Ejecutando consultas a la base de datos...")
        
        # Consulta de usuarios
        users_result = session.execute(select(User))
        users = users_result.unique().scalars().all()
        
        # Consulta de PLCs con relaciones
        plcs_result = session.execute(
            select(PLC)
            .options(joinedload(PLC.sensors))
        )
        plcs = plcs_result.unique().scalars().all()
        
        # Consulta de motores con relaciones
        motors_result = session.execute(
            select(Motor)
            .options(joinedload(Motor.plc))
        )
        motors = motors_result.unique().scalars().all()
        
        # Consulta de sensores optimizada
        sensors_result = session.execute(
            select(Sensor)
            .options(
                joinedload(Sensor.plc),
                joinedload(Sensor.sensor_type)
            )
        )
        sensors = sensors_result.unique().scalars().all()
        
        # Consulta de datos climáticos
        climate_result = session.execute(select(EnvironmentReading))
        climate_data = climate_result.unique().scalars().all()

        # Obtener datos climáticos más recientes
        latest_climate_result = session.execute(
            select(EnvironmentReading)
            .order_by(desc(EnvironmentReading.measured_at))
            .limit(1)
        )
        latest_climate = latest_climate_result.scalar_one_or_none()

        print(f"Consultas completadas: {len(users)} usuarios, {len(plcs)} PLCs, {len(motors)} motores, {len(sensors)} sensores")

        # Obtener datos para alertas del CPD
        cpd_temperature = None
        cpd_humidity = None

        # Intentar obtener datos reales del sistema primero
        if climate_data:
            latest_climate_data = climate_data[0] if climate_data else None
            if latest_climate_data:
                cpd_temperature = latest_climate_data.temperature
                cpd_humidity = latest_climate_data.humidity
                print(f"🌡️ Datos CPD reales - Temp: {cpd_temperature}°C, Hum: {cpd_humidity}%")

        # Si no hay datos reales, usar datos simulados del frontend o generar simulados
        if cpd_temperature is None and weather_data:
            if hasattr(weather_data, 'system_temperature') and weather_data.system_temperature:
                cpd_temperature = weather_data.system_temperature
                cpd_humidity = weather_data.system_humidity
                print(f"🌡️ Datos CPD del frontend - Temp: {cpd_temperature}°C, Hum: {cpd_humidity}%")
            else:
                # Generar datos simulados realistas para CPD
                cpd_temperature = round(random.uniform(18, 32), 1)
                cpd_humidity = random.randint(35, 75)
                print(f"🌡️ Datos CPD simulados - Temp: {cpd_temperature}°C, Hum: {cpd_humidity}%")

        # GENERAR ALERTAS DEL CPD - INCLUYE TEMPERATURA Y HUMEDAD
        cpd_alerts = analyze_cpd_alerts(cpd_temperature, cpd_humidity)
        print(f"🚨 Alertas CPD generadas: {len(cpd_alerts)}")

        # OBTENER LOGS DEL SISTEMA
        system_logs = get_system_logs(session)
        print(f"📋 Logs del sistema obtenidos: {len(system_logs)}")

        # Estadísticas detalladas
        active_sensors = len([s for s in sensors if s.active])
        inactive_sensors = len([s for s in sensors if not s.active])
        active_users = len([u for u in users if u.is_active])
        inactive_users = len([u for u in users if not u.is_active])
        activity_rate = (active_users / len(users) * 100) if users else 0
        
        # Información de sensores por tipo
        sensor_types = {}
        for sensor in sensors:
            type_name = sensor.sensor_type.code if sensor.sensor_type else "Sin tipo"
            if type_name not in sensor_types:
                sensor_types[type_name] = 0
            sensor_types[type_name] += 1
        
        # PLCs con cantidad de sensores
        plc_sensor_count = {}
        for plc in plcs:
            plc_sensor_count[plc.name] = len([s for s in sensors if s.plc_id == plc.plc_id])

        # Generar gráficas simuladas
        print("=== INICIANDO GENERACION DE GRAFICAS PARA PDF ===")
        chart_paths, sensor_charts = generate_simulated_charts(session)
        
        # Verificar gráficas generadas
        print(f"Graficas generadas - General: {len(chart_paths)}, Sensores: {len(sensor_charts)}")
        for title, path in chart_paths:
            exists = os.path.exists(path)
            print(f"Grafica '{title}': {'✓ EXISTE' if exists else '✗ NO EXISTE'} en {path}")
        
        for sensor_info in sensor_charts:
            exists = os.path.exists(sensor_info["chart_path"])
            print(f"Sensor '{sensor_info['name']}': {'✓ EXISTE' if exists else '✗ NO EXISTE'} en {sensor_info['chart_path']}")

        # CERRAR LA SESIÓN DE BASE DE DATOS ANTES DE GENERAR EL PDF
        print("Cerrando sesión de base de datos...")
        session.close()
        
        # GENERAR EL PDF FUERA DEL CONTEXTO DE LA BASE DE DATOS
        print("Generando PDF...")
        pdf_buffer = generate_pdf_content(
            users=users,
            plcs=plcs,
            motors=motors,
            sensors=sensors,
            climate_data=climate_data,
            latest_climate=latest_climate,
            weather_data=weather_data,
            cpd_temperature=cpd_temperature,
            cpd_humidity=cpd_humidity,
            cpd_alerts=cpd_alerts,
            system_logs=system_logs,
            active_sensors=active_sensors,
            inactive_sensors=inactive_sensors,
            active_users=active_users,
            inactive_users=inactive_users,
            activity_rate=activity_rate,
            sensor_types=sensor_types,
            plc_sensor_count=plc_sensor_count,
            chart_paths=chart_paths,
            sensor_charts=sensor_charts,
            now_local=now_local
        )

        # Limpiar archivos temporales de gráficas
        try:
            for _, chart_path in chart_paths:
                if os.path.exists(chart_path):
                    os.remove(chart_path)
                    print(f"✓ Archivo temporal limpiado: {chart_path}")
            for sensor_info in sensor_charts:
                if os.path.exists(sensor_info["chart_path"]):
                    os.remove(sensor_info["chart_path"])
                    print(f"✓ Archivo temporal limpiado: {sensor_info['chart_path']}")
        except Exception as e:
            print(f"Error limpiando archivos temporales: {str(e)}")

        print("=== REPORTE PDF GENERADO EXITOSAMENTE ===")
        
        # Verificar que el buffer tiene datos
        buffer_size = pdf_buffer.getbuffer().nbytes
        print(f"Tamaño del buffer: {buffer_size} bytes")
        
        if buffer_size == 0:
            raise Exception("El buffer del PDF está vacío")
            
        filename = f"reporte_sistema_{now_local.strftime('%Y%m%d_%H%M')}.pdf"
        print(f"Enviando PDF para descarga: {filename}")
        
        return StreamingResponse(
            pdf_buffer,
            media_type="application/pdf",
            headers={"Content-Disposition": f"attachment; filename={filename}"}
        )

    except Exception as e:
        # Log del error para debugging
        print(f"❌ Error generando reporte: {str(e)}")
        print(f"Tipo de error: {type(e)}")
        import traceback
        print(f"Traceback completo: {traceback.format_exc()}")
        raise HTTPException(
            status_code=500, 
            detail=f"Error generando reporte: {str(e)}"
        )

def generate_pdf_content(
    users, plcs, motors, sensors, climate_data, latest_climate, weather_data,
    cpd_temperature, cpd_humidity, cpd_alerts, system_logs, active_sensors,
    inactive_sensors, active_users, inactive_users, activity_rate, sensor_types,
    plc_sensor_count, chart_paths, sensor_charts, now_local
):
    """Genera el contenido del PDF fuera del contexto de la base de datos"""
    
    # Generar PDF
    pdf = PDFReport()
    pdf.add_page()

    # Fecha de generación justo antes del primer capítulo
    pdf.set_font('Arial', 'I', 10)
    pdf.cell(0, 8, safe_text(f'Generado el: {now_local.strftime("%d/%m/%Y a las %H:%M:%S")} (Hora local Bolivia)'), 0, 1, 'C')
    pdf.ln(5)

    # CONDICIONES CLIMÁTICAS ACTUALES
    pdf.chapter_title('CONDICIONES CLIMATICAS ACTUALES')
    
    # Verificar si tenemos datos del frontend
    if weather_data and all([
        weather_data.weather_condition,
        weather_data.temperature is not None,
        weather_data.location,
        weather_data.humidity is not None,
        weather_data.wind_speed is not None,
        weather_data.feels_like is not None,
        weather_data.current_time
    ]):
        # Usar datos reales del frontend
        weather_info = [
            ("Condicion:", weather_data.weather_condition),
            ("Temperatura:", f"{weather_data.temperature}°C"),
            ("Ubicacion:", weather_data.location),
            ("Hora:", weather_data.current_time),
            ("Humedad:", f"{weather_data.humidity}%"),
            ("Viento:", f"{weather_data.wind_speed} km/h"),
            ("Sensacion termica:", f"{weather_data.feels_like}°C"),
            ("Actualizado:", weather_data.current_time)
        ]
        has_note = False
    else:
        # Usar datos simulados o de la base de datos
        if latest_climate:
            # Determinar ubicación basada en los sensores
            location = "La Paz, Bolivia"  # Por defecto
            for sensor in sensors:
                if sensor.location and ("potosi" in sensor.location.lower() or "potosi" in sensor.location.lower()):
                    location = "Potosi, Bolivia"
                    break
                elif sensor.location and ("santa cruz" in sensor.location.lower()):
                    location = "Santa Cruz, Bolivia"
                    break
                elif sensor.location and ("cochabamba" in sensor.location.lower()):
                    location = "Cochabamba, Bolivia"
                    break
            
            # Formatear hora de medición
            if latest_climate.measured_at:
                if latest_climate.measured_at.tzinfo is None:
                    # Si no tiene timezone, asumir que es UTC y convertir a Bolivia
                    measured_utc = latest_climate.measured_at.replace(tzinfo=timezone.utc)
                    measured_local = measured_utc.astimezone(pytz.timezone('America/La_Paz'))
                else:
                    measured_local = latest_climate.measured_at.astimezone(pytz.timezone('America/La_Paz'))
                measure_time = measured_local.strftime("%I:%M %p").lower().replace("am", "a. m.").replace("pm", "p. m.")
            else:
                measure_time = now_local.strftime("%I:%M %p").lower().replace("am", "a. m.").replace("pm", "p. m.")
            
            # Determinar condición climática
            weather_condition, temp, hum = get_weather_condition(latest_climate.temperature, latest_climate.humidity)
            
            # Sección de clima
            weather_info = [
                ("Condicion:", weather_condition),
                ("Temperatura:", f"{temp or 'N/A'}°C"),
                ("Ubicacion:", location),
                ("Hora:", measure_time),
                ("Humedad:", f"{hum or 'N/A'}%"),
                ("Viento:", "12.5 km/h"),
                ("Sensacion termica:", f"{temp or 'N/A'}°C"),
                ("Actualizado:", measure_time)
            ]
            has_note = False
        else:
            # Generar datos climáticos simulados
            weather_data_sim = get_simulated_weather_data()
            
            # Determinar ubicación basada en los sensores
            location = "La Paz, Bolivia"  # Por defecto
            for sensor in sensors:
                if sensor.location and ("potosi" in sensor.location.lower() or "potosi" in sensor.location.lower()):
                    location = "Potosi, Bolivia"
                    break
                elif sensor.location and ("santa cruz" in sensor.location.lower()):
                    location = "Santa Cruz, Bolivia"
                    break
                elif sensor.location and ("cochabamba" in sensor.location.lower()):
                    location = "Cochabamba, Bolivia"
                    break
            
            current_time = now_local.strftime("%I:%M %p").lower().replace("am", "a. m.").replace("pm", "p. m.")
            
            # Sección de clima con datos simulados
            weather_info = [
                ("Condicion:", weather_data_sim["condition"]),
                ("Temperatura:", f"{weather_data_sim['temperature']}°C"),
                ("Ubicacion:", location),
                ("Hora:", current_time),
                ("Humedad:", f"{weather_data_sim['humidity']}%"),
                ("Viento:", f"{weather_data_sim['wind_speed']} km/h"),
                ("Sensacion termica:", f"{weather_data_sim['feels_like']}°C"),
                ("Actualizado:", current_time)
            ]
            has_note = True
    
    pdf.chapter_body(weather_info)
    
    if has_note:
        # Información de las gráficas
        pdf.set_font('Arial', 'I', 10)
        pdf.cell(0, 8, safe_text('Datos simulados para demostracion - Periodo: ultimos 10 minutos'), 0, 1)
        pdf.ln(5)

    # RESUMEN EJECUTIVO
    pdf.chapter_title('RESUMEN EJECUTIVO')
    pdf.chapter_body([
        ("Estado del Sistema:", "OPERATIVO"),
        ("Usuarios Activos:", f"{active_users}/{len(users)}"),
        ("Tasa de Actividad:", f"{activity_rate:.1f}%"),
        ("Sensores Activos:", f"{active_sensors}/{len(sensors)}"),
        ("PLCs Operativos:", f"{len(plcs)} dispositivos"),
        ("Motores Registrados:", f"{len(motors)} unidades")
    ])

    # ALERTAS DEL SISTEMA CPD
    pdf.add_alerts_section(cpd_alerts)

    # LOGS DEL SISTEMA
    pdf.add_logs_section(system_logs)

    # GRÁFICAS GENERALES
    if chart_paths:
        pdf.chapter_title('GRAFICAS DEL SISTEMA')
        for title, chart_path in chart_paths:
            pdf.add_chart_image(chart_path, title)

    # GRÁFICAS DE SENSORES INDIVIDUALES
    if sensor_charts:
        pdf.chapter_title('GRAFICAS DE SENSORES INDIVIDUALES')
        for sensor_info in sensor_charts:
            pdf.add_chart_image(sensor_info["chart_path"], 
                              f"{sensor_info['name']} - {sensor_info['chart_type']}")

    # INFORMACIÓN DETALLADA DEL SISTEMA
    pdf.add_page()
    pdf.chapter_title('INFORMACION DETALLADA DEL SISTEMA')

    # Usuarios del sistema
    pdf.set_font('Arial', 'B', 12)
    pdf.cell(0, 10, safe_text('USUARIOS DEL SISTEMA'), 0, 1)
    pdf.set_font('Arial', '', 10)
    pdf.cell(0, 6, safe_text(f'Total: {len(users)} usuarios | Activos: {active_users} | Inactivos: {inactive_users}'), 0, 1)
    pdf.ln(2)

    # PLCs del sistema
    pdf.set_font('Arial', 'B', 12)
    pdf.cell(0, 10, safe_text('DISPOSITIVOS PLC'), 0, 1)
    pdf.set_font('Arial', '', 10)
    for plc_name, sensor_count in plc_sensor_count.items():
        pdf.cell(0, 6, safe_text(f'- {plc_name}: {sensor_count} sensores'), 0, 1)
    pdf.ln(2)

    # Sensores por tipo
    pdf.set_font('Arial', 'B', 12)
    pdf.cell(0, 10, safe_text('SENSORES POR TIPO'), 0, 1)
    pdf.set_font('Arial', '', 10)
    for sensor_type, count in sensor_types.items():
        pdf.cell(0, 6, safe_text(f'- {sensor_type}: {count} sensores'), 0, 1)

    # FIRMA Y VALIDACION
    pdf.ln(10)
    pdf.set_font('Arial', 'I', 10)
    pdf.cell(0, 8, safe_text("--- Reporte generado automaticamente por el Sistema de Monitoreo ---"), 0, 1, 'C')

    print("Convirtiendo PDF a bytes...")
    
    # MÉTODO ALTERNATIVO MÁS SEGURO - Guardar temporalmente y leer
    try:
        temp_pdf_path = os.path.join(tempfile.gettempdir(), f"temp_report_{now_local.strftime('%Y%m%d_%H%M%S')}.pdf")
        pdf.output(temp_pdf_path)
        
        # Leer el archivo como bytes
        with open(temp_pdf_path, 'rb') as f:
            pdf_bytes = f.read()
        
        print(f"PDF guardado temporalmente: {len(pdf_bytes)} bytes")
        pdf_buffer = BytesIO(pdf_bytes)
        pdf_buffer.seek(0)
        
        # Limpiar archivo temporal
        os.remove(temp_pdf_path)
        print("✓ Archivo temporal PDF limpiado")
        
    except Exception as file_error:
        print(f"Error con método de archivo temporal: {str(file_error)}")
        # Fallback al método original
        pdf_output = pdf.output(dest='S')
        pdf_bytes = pdf_output.encode('latin1', 'replace')
        pdf_buffer = BytesIO(pdf_bytes)
        pdf_buffer.seek(0)
        print("✓ PDF convertido usando método original")

    return pdf_buffer
# El resto del código para generate_excel_report se mantiene igual...
# [Aquí iría el código completo de generate_excel_report que ya tenías funcionando]





# Endpoints específicos para cada tipo de reporte



# Modelo Pydantic para los datos del WeatherWidget
class WeatherWidgetData(BaseModel):
    weather_condition: str = None
    temperature: float = None
    location: str = None
    humidity: float = None
    wind_speed: float = None
    feels_like: float = None
    current_time: str = None
    system_temperature: float = None
    system_humidity: float = None
    emoji: str = None
    description: str = None


@router.post("/weather")
def generate_weather_report(
    weather_data: WeatherWidgetData = None,
    session: Session = Depends(get_db)
):
    """Genera reporte de condiciones climáticas con datos EXACTOS del WeatherWidget"""
    try:
        print("=== INICIANDO GENERACION DE REPORTE CLIMATICO ===")
        
        # 1. VERIFICAR DATOS DEL WEATHERWIDGET
        has_weather_data = False
        weather_info = []
        
        if weather_data and weather_data.temperature is not None:
            print("📡 Usando datos REALES del WeatherWidget")
            print(f"🌤️  Emoji: {weather_data.emoji}")
            print(f"🌡️  Temperatura: {weather_data.temperature}°C")
            print(f"📍 Ubicación: {weather_data.location}")
            print(f"💧 Humedad: {weather_data.humidity}%")
            print(f"🌬️  Viento: {weather_data.wind_speed} km/h")
            print(f"🕒 Hora: {weather_data.current_time}")
            print(f"📝 Descripción: {weather_data.description}")
            
            # Usar datos EXACTOS del WeatherWidget
            weather_info = [
                ("Condicion:", weather_data.description or weather_data.weather_condition or "N/A"),
                ("Temperatura:", f"{weather_data.temperature}°C"),
                ("Ubicacion:", weather_data.location or "Ubicación no disponible"),
                ("Hora:", weather_data.current_time or "Hora no disponible"),
                ("Humedad:", f"{weather_data.humidity}%" if weather_data.humidity is not None else "N/A"),
                ("Viento:", f"{weather_data.wind_speed} km/h" if weather_data.wind_speed is not None else "N/A"),
                ("Sensacion termica:", f"{weather_data.feels_like}°C" if weather_data.feels_like is not None else f"{weather_data.temperature}°C"),
                ("Actualizado:", weather_data.current_time or "N/A")
            ]
            has_weather_data = True
        else:
            print("⚠️ No se recibieron datos del WeatherWidget")
        
        session.close()
        
        # 2. GENERAR PDF
        pdf = PDFReport()
        pdf.add_page()
        
        tz = pytz.timezone('America/La_Paz')
        now_local = datetime.now(tz)
        
        # Fecha de generación
        pdf.set_font('Arial', 'I', 10)
        pdf.cell(0, 8, safe_text(f'Generado el: {now_local.strftime("%d/%m/%Y a las %H:%M:%S")} (Hora local Bolivia)'), 0, 1, 'C')
        pdf.ln(5)
        
        # Título principal
        pdf.chapter_title('CONDICIONES CLIMATICAS ACTUALES')
        
        # 3. MOSTRAR DATOS SEGÚN DISPONIBILIDAD
        if has_weather_data:
            # Usar datos EXACTOS del WeatherWidget
            pdf.chapter_body(weather_info)
            
            # Mostrar emoji si está disponible
            if weather_data.emoji:
                pdf.set_font('Arial', '', 12)
                pdf.cell(0, 8, safe_text(f"Estado: {weather_data.description or weather_data.weather_condition}"), 0, 1)
                pdf.ln(5)
                
        else:
            # Mostrar mensaje de datos no disponibles
            no_data_info = [
                ("Estado:", "DATOS NO DISPONIBLES"),
                ("Mensaje:", "No se recibieron datos del clima en tiempo real"),
                ("Recomendación:", "Verificar conexión con el servicio climático"),
                ("Fuente:", "WeatherWidget")
            ]
            pdf.chapter_body(no_data_info)
        
        # 4. CONVERTIR Y RETORNAR PDF
        pdf_output = pdf.output(dest='S')
        pdf_bytes = pdf_output.encode('latin-1', 'replace')
        pdf_buffer = BytesIO(pdf_bytes)
        pdf_buffer.seek(0)
        
        filename = f"reporte_climatico_{now_local.strftime('%Y%m%d_%H%M')}.pdf"
        
        print(f"=== REPORTE CLIMATICO GENERADO: {filename} ===")
        
        return StreamingResponse(
            pdf_buffer,
            media_type="application/pdf",
            headers={"Content-Disposition": f"attachment; filename={filename}"}
        )
        
    except Exception as e:
        print(f"❌ Error generando reporte climático: {str(e)}")
        import traceback
        print(f"Traceback: {traceback.format_exc()}")
        session.close()
        raise HTTPException(status_code=500, detail=f"Error generando reporte climático: {str(e)}")

@router.post("/alerts")
def generate_alerts_report(
    weather_data: WeatherWidgetData = None,
    session: Session = Depends(get_db)
):
    """Genera reporte de alertas con datos REALES del sistema"""
    try:
        print("=== INICIANDO GENERACION DE REPORTE DE ALERTAS ===")
        
        # 1. OBTENER DATOS DEL CPD (prioridad: datos del frontend -> datos del sistema)
        cpd_temperature = None
        cpd_humidity = None
        
        if weather_data and weather_data.system_temperature is not None:
            # Usar datos del frontend
            cpd_temperature = weather_data.system_temperature
            cpd_humidity = weather_data.system_humidity
            print(f"🌡️ Datos CPD del frontend - Temp: {cpd_temperature}°C, Hum: {cpd_humidity}%")
        else:
            # Usar datos del sistema
            latest_climate_result = session.execute(
                select(EnvironmentReading)
                .order_by(desc(EnvironmentReading.measured_at))
                .limit(1)
            )
            latest_climate = latest_climate_result.scalar_one_or_none()
            
            cpd_temperature = latest_climate.temperature if latest_climate else None
            cpd_humidity = latest_climate.humidity if latest_climate else None
            print(f"🌡️ Datos CPD del sistema - Temp: {cpd_temperature}°C, Hum: {cpd_humidity}%")
        
        # 2. GENERAR ALERTAS CON DATOS REALES
        cpd_alerts = analyze_cpd_alerts(cpd_temperature, cpd_humidity)
        
        print(f"📋 Alertas generadas: {len(cpd_alerts)}")
        for alert in cpd_alerts:
            print(f"   - {alert['icon']} {alert['type']}: {alert['message']}")
        
        # 3. FILTRAR ALERTAS RELEVANTES
        filtered_alerts = []
        for alert in cpd_alerts:
            if "Dentro de parametros normales" not in alert['message']:
                filtered_alerts.append(alert)
        
        # 4. AGREGAR MENSAJE DE ACTUALIZACIÓN
        has_update_message = any("actualizado" in alert['message'].lower() for alert in filtered_alerts)
        if not has_update_message:
            filtered_alerts.append({
                'type': 'INFO',
                'icon': 'ℹ️',
                'message': 'Sistema actualizado correctamente',
                'severity': 'NINGUNA'
            })
        
        print(f"📊 Alertas finales a mostrar: {len(filtered_alerts)}")
        
        session.close()
        
        # 5. GENERAR PDF
        pdf = PDFReport()
        pdf.add_page()
        
        tz = pytz.timezone('America/La_Paz')
        now_local = datetime.now(tz)
        
        # Fecha de generación
        pdf.set_font('Arial', 'I', 10)
        pdf.cell(0, 8, safe_text(f'Generado el: {now_local.strftime("%d/%m/%Y a las %H:%M:%S")} (Hora local Bolivia)'), 0, 1, 'C')
        pdf.ln(5)
        
        # 6. USAR add_alerts_section CON LAS ALERTAS
        pdf.add_alerts_section(filtered_alerts, "ALERTAS DEL SISTEMA CPD")
        
        # 7. CONVERTIR Y RETORNAR PDF
        pdf_output = pdf.output(dest='S')
        pdf_bytes = pdf_output.encode('latin-1', 'replace')
        pdf_buffer = BytesIO(pdf_bytes)
        pdf_buffer.seek(0)
        
        filename = f"alertas_cpd_{now_local.strftime('%Y%m%d_%H%M')}.pdf"
        
        print(f"=== REPORTE DE ALERTAS GENERADO: {filename} ===")
        
        return StreamingResponse(
            pdf_buffer,
            media_type="application/pdf", 
            headers={"Content-Disposition": f"attachment; filename={filename}"}
        )
        
    except Exception as e:
        print(f"❌ Error generando reporte de alertas: {str(e)}")
        import traceback
        print(f"Traceback: {traceback.format_exc()}")
        session.close()
        raise HTTPException(status_code=500, detail=f"Error generando reporte de alertas: {str(e)}")


@router.post("/executive")
def generate_executive_report(session: Session = Depends(get_db)):
    """Genera reporte ejecutivo DETALLADO con información completa del sistema"""
    try:
        print("=== INICIANDO GENERACION DE REPORTE EJECUTIVO DETALLADO ===")
        
        # OBTENER DATOS DETALLADOS DEL SISTEMA
        
        # 1. Obtener usuarios con todos los detalles
        users_result = session.execute(select(User))
        users = users_result.unique().scalars().all()
        users_count = len(users)
        active_users = len([user for user in users if user.is_active])
        
        # 2. Obtener PLCs con todos los detalles
        plcs_result = session.execute(select(PLC))
        plcs = plcs_result.unique().scalars().all()
        plcs_count = len(plcs)
        
        # 3. Obtener sensores con todos los detalles (incluyendo tipo)
        sensors_result = session.execute(
            select(Sensor).options(joinedload(Sensor.sensor_type))
        )
        sensors = sensors_result.unique().scalars().all()
        sensors_count = len(sensors)
        active_sensors = len([sensor for sensor in sensors if sensor.active != False])
        
        # 4. Obtener motores con todos los detalles (incluyendo PLC)
        motors_result = session.execute(
            select(Motor).options(joinedload(Motor.plc))
        )
        motors = motors_result.unique().scalars().all()
        motors_count = len(motors)
        
        print(f"📊 Datos DETALLADOS del sistema:")
        print(f"   👥 Usuarios: {users_count}")
        print(f"   🔧 PLCs: {plcs_count}")
        print(f"   🌡️ Sensores: {sensors_count}")
        print(f"   ⚙️ Motores: {motors_count}")
        
        # Calcular tasa de actividad
        activity_rate = (active_users/users_count * 100) if users_count else 0
        
        # Determinar estado del sistema
        system_status = "OPERATIVO"
        if users_count == 0:
            system_status = "SIN USUARIOS"
        elif active_users == 0:
            system_status = "INACTIVO"
        elif sensors_count == 0:
            system_status = "SIN SENSORES"
        elif active_sensors < sensors_count:
            system_status = "EN MANTENIMIENTO"
        
        # GENERAR PDF EJECUTIVO DETALLADO
        pdf = PDFReport()
        pdf.add_page()
        
        tz = pytz.timezone('America/La_Paz')
        now_local = datetime.now(tz)
        
        # Fecha de generación
        pdf.set_font('Arial', 'I', 10)
        pdf.cell(0, 8, safe_text(f'Generado el: {now_local.strftime("%d/%m/%Y a las %H:%M:%S")} (Hora local Bolivia)'), 0, 1, 'C')
        pdf.ln(5)
        
        # RESUMEN EJECUTIVO
        pdf.chapter_title('RESUMEN EJECUTIVO DEL SISTEMA')
        
        executive_info = [
            ("Estado del Sistema:", system_status),
            ("Usuarios Activos:", f"{active_users}/{users_count}"),
            ("Tasa de Actividad:", f"{activity_rate:.1f}%"),
            ("Sensores Activos:", f"{active_sensors}/{sensors_count}"),
            ("PLCs Operativos:", f"{plcs_count} dispositivos"),
            ("Motores Registrados:", f"{motors_count} unidades")
        ]
        
        pdf.chapter_body(executive_info)
        pdf.ln(10)
        
        # DETALLE DE USUARIOS
        pdf.chapter_title('DETALLE DE USUARIOS REGISTRADOS')
        pdf.set_font('Arial', 'B', 10)
        pdf.cell(60, 8, safe_text('EMAIL'), 1, 0, 'C')
        pdf.cell(40, 8, safe_text('NOMBRE'), 1, 0, 'C')
        pdf.cell(20, 8, safe_text('ACTIVO'), 1, 0, 'C')
        pdf.cell(25, 8, safe_text('VERIFICADO'), 1, 1, 'C')
        
        pdf.set_font('Arial', '', 9)
        for user in users:
            email = user.email or "N/A"
            full_name = getattr(user, 'full_name', 'N/A') or "N/A"
            activo = "Sí" if user.is_active else "No"
            verificado = "Sí" if getattr(user, 'is_verified', False) else "No"
            
            pdf.cell(60, 8, safe_text(email[:25]), 1, 0)
            pdf.cell(40, 8, safe_text(full_name[:18]), 1, 0)
            pdf.cell(20, 8, safe_text(activo), 1, 0, 'C')
            pdf.cell(25, 8, safe_text(verificado), 1, 1, 'C')
        
        pdf.ln(10)
        
        # DETALLE DE PLCs
        if plcs:
            pdf.chapter_title('DETALLE DE PLCs REGISTRADOS')
            pdf.set_font('Arial', 'B', 10)
            pdf.cell(40, 8, safe_text('NOMBRE DEL PLC'), 1, 0, 'C')
            pdf.cell(40, 8, safe_text('DIRECCIÓN IP'), 1, 0, 'C')
            pdf.cell(30, 8, safe_text('PROTOCOLO'), 1, 0, 'C')
            pdf.cell(45, 8, safe_text('UBICACIÓN'), 1, 1, 'C')
            
            pdf.set_font('Arial', '', 9)
            for plc in plcs:
                nombre = plc.name or "N/A"
                ip = getattr(plc, 'ip_address', 'N/A') or "N/A"
                protocolo = getattr(plc, 'protocol', 'N/A') or "N/A"
                ubicacion = getattr(plc, 'location', 'N/A') or "N/A"
                
                pdf.cell(40, 8, safe_text(nombre[:18]), 1, 0)
                pdf.cell(40, 8, safe_text(ip[:15]), 1, 0)
                pdf.cell(30, 8, safe_text(protocolo[:12]), 1, 0)
                pdf.cell(45, 8, safe_text(ubicacion[:20]), 1, 1)
            
            pdf.ln(10)
        
        # DETALLE DE SENSORES
        if sensors:
            pdf.chapter_title('🌡️ DETALLE DE SENSORES REGISTRADOS')
            pdf.set_font('Arial', 'B', 10)
            pdf.cell(30, 8, safe_text('NOMBRE'), 1, 0, 'C')
            pdf.cell(25, 8, safe_text('TIPO'), 1, 0, 'C')
            pdf.cell(30, 8, safe_text('TAG'), 1, 0, 'C')
            pdf.cell(40, 8, safe_text('UBICACIÓN'), 1, 0, 'C')
            pdf.cell(20, 8, safe_text('UNIDAD'), 1, 1, 'C')
            
            pdf.set_font('Arial', '', 9)
            for sensor in sensors:
                nombre = sensor.name or "N/A"
                tipo = sensor.sensor_type.code if sensor.sensor_type else "N/A"
                tag = getattr(sensor, 'tag_address', 'N/A') or "N/A"
                ubicacion = getattr(sensor, 'location', 'N/A') or "N/A"
                unidad = getattr(sensor, 'unit', 'N/A') or "N/A"
                
                pdf.cell(30, 8, safe_text(nombre[:12]), 1, 0)
                pdf.cell(25, 8, safe_text(tipo[:8]), 1, 0)
                pdf.cell(30, 8, safe_text(tag[:10]), 1, 0)
                pdf.cell(40, 8, safe_text(ubicacion[:18]), 1, 0)
                pdf.cell(20, 8, safe_text(unidad[:6]), 1, 1)
            
            pdf.ln(10)
        
        # DETALLE DE MOTORES
        if motors:
            pdf.chapter_title('⚙️ DETALLE DE MOTORES REGISTRADOS')
            pdf.set_font('Arial', 'B', 10)
            pdf.cell(25, 8, safe_text('NOMBRE'), 1, 0, 'C')
            pdf.cell(30, 8, safe_text('DIRECCIÓN COIL'), 1, 0, 'C')
            pdf.cell(30, 8, safe_text('UBICACIÓN'), 1, 0, 'C')
            pdf.cell(45, 8, safe_text('PLC ASIGNADO'), 1, 0, 'C')
            pdf.cell(35, 8, safe_text('DESCRIPCIÓN'), 1, 1, 'C')
            
            pdf.set_font('Arial', '', 9)
            for motor in motors:
                nombre = motor.name or "N/A"
                coil = getattr(motor, 'coil_address', 'N/A') or "N/A"
                ubicacion = getattr(motor, 'location', 'N/A') or "N/A"
                plc_nombre = motor.plc.name if motor.plc else "N/A"
                plc_ip = motor.plc.ip_address if motor.plc else ""
                descripcion = getattr(motor, 'description', 'N/A') or "N/A"
                
                pdf.cell(25, 8, safe_text(nombre[:10]), 1, 0)
                pdf.cell(30, 8, safe_text(coil[:12]), 1, 0)
                pdf.cell(30, 8, safe_text(ubicacion[:12]), 1, 0)
                pdf.cell(45, 8, safe_text(f"{plc_nombre} ({plc_ip})"[:20]), 1, 0)
                pdf.cell(35, 8, safe_text(descripcion[:15]), 1, 1)
        
        session.close()
        
        # Convertir y retornar PDF
        pdf_output = pdf.output(dest='S')
        pdf_bytes = pdf_output.encode('latin-1', 'replace')
        pdf_buffer = BytesIO(pdf_bytes)
        pdf_buffer.seek(0)
        
        filename = f"resumen_ejecutivo_detallado_{now_local.strftime('%Y%m%d_%H%M')}.pdf"
        
        print(f"=== REPORTE EJECUTIVO DETALLADO GENERADO: {filename} ===")
        
        return StreamingResponse(
            pdf_buffer,
            media_type="application/pdf",
            headers={"Content-Disposition": f"attachment; filename={filename}"}
        )
        
    except Exception as e:
        print(f"❌ Error generando reporte ejecutivo detallado: {str(e)}")
        import traceback
        print(f"Traceback: {traceback.format_exc()}")
        session.close()
        raise HTTPException(status_code=500, detail=f"Error generando reporte ejecutivo: {str(e)}")

@router.post("/logs")
def generate_logs_report(session: Session = Depends(get_db)):
    """Genera reporte de logs del sistema usando la misma lógica del frontend"""
    try:
        print("=== INICIANDO GENERACION DE REPORTE DE LOGS ===")
        
        # Usar la misma función que tu logs.py para generar logs dinámicos
        from app.api.v1.logs import generate_dynamic_logs
        
        # Obtener logs dinámicos (igual que hace el frontend)
        logs = generate_dynamic_logs()
        
        # Ordenar por timestamp descendente (más reciente primero)
        logs.sort(key=lambda x: x["timestamp"], reverse=True)
        
        print(f"📋 Logs generados dinámicamente: {len(logs)} registros")
        
        # Generar PDF de logs
        pdf = PDFReport()
        pdf.add_page()
        
        tz = pytz.timezone('America/La_Paz')
        now_local = datetime.now(tz)
        
        # Fecha de generación
        pdf.set_font('Arial', 'I', 10)
        pdf.cell(0, 8, safe_text(f'Generado el: {now_local.strftime("%d/%m/%Y a las %H:%M:%S")} (Hora local Bolivia)'), 0, 1, 'C')
        pdf.ln(5)
        
        # Título principal
        pdf.chapter_title('LOGS DEL SISTEMA')
        
        # Mostrar logs en formato similar al frontend
        pdf.set_font('Arial', '', 10)
        
        if logs:
            for log in logs[:50]:  # Mostrar últimos 50
                # Formatear timestamp
                log_time = datetime.fromisoformat(log["timestamp"].replace('Z', '+00:00')).astimezone(tz).strftime("%H:%M:%S")
                log_level = log.get("level", "INFO")
                log_module = log.get("module", "SYSTEM")
                log_message = log.get("message", "")
                
                # Formatear exactamente como en el frontend
                log_text = f"[{log_time}] [{log_level:5}] [{log_module:10}] {log_message}"
                
                pdf.multi_cell(0, 6, safe_text(log_text))
                pdf.ln(1)
        else:
            pdf.cell(0, 8, safe_text('No hay logs disponibles en el sistema'), 0, 1)
        
        # Estadísticas de logs
        pdf.ln(10)
        pdf.set_font('Arial', 'B', 10)
        pdf.cell(0, 8, safe_text('ESTADÍSTICAS DE LOGS:'), 0, 1)
        
        pdf.set_font('Arial', '', 9)
        total_logs = len(logs)
        info_logs = len([log for log in logs if log.get("level") == "INFO"])
        warning_logs = len([log for log in logs if log.get("level") == "WARNING"])
        error_logs = len([log for log in logs if log.get("level") == "ERROR"])
        debug_logs = len([log for log in logs if log.get("level") == "DEBUG"])
        
        pdf.cell(0, 6, safe_text(f'• Total de logs: {total_logs}'), 0, 1)
        pdf.cell(0, 6, safe_text(f'• Información: {info_logs}'), 0, 1)
        pdf.cell(0, 6, safe_text(f'• Advertencias: {warning_logs}'), 0, 1)
        pdf.cell(0, 6, safe_text(f'• Errores: {error_logs}'), 0, 1)
        pdf.cell(0, 6, safe_text(f'• Debug: {debug_logs}'), 0, 1)
        
        # Resumen final
        pdf.ln(5)
        pdf.set_font('Arial', 'I', 9)
        pdf.cell(0, 6, safe_text(f'Logs mostrados: {min(len(logs), 50)} de {len(logs)} registros'), 0, 1)
        pdf.cell(0, 6, safe_text('Sistema de monitoreo activo - Registros en tiempo real'), 0, 1)
        
        # Convertir y retornar PDF
        pdf_output = pdf.output(dest='S')
        pdf_bytes = pdf_output.encode('latin-1', 'replace')
        pdf_buffer = BytesIO(pdf_bytes)
        pdf_buffer.seek(0)
        
        filename = f"reporte_logs_{now_local.strftime('%Y%m%d_%H%M')}.pdf"
        
        print(f"=== REPORTE DE LOGS GENERADO: {filename} ===")
        
        return StreamingResponse(
            pdf_buffer,
            media_type="application/pdf",
            headers={"Content-Disposition": f"attachment; filename={filename}"}
        )
        
    except Exception as e:
        print(f"❌ Error generando reporte de logs: {str(e)}")
        import traceback
        print(f"Traceback: {traceback.format_exc()}")
        raise HTTPException(status_code=500, detail=f"Error generando reporte de logs: {str(e)}")


@router.post("/charts")
def generate_charts_report(session: Session = Depends(get_db)):
    """Genera reporte de gráficas con IMÁGENES reales de gráficas"""
    try:
        print("=== INICIANDO GENERACION DE REPORTE DE GRAFICAS ===")
        
        # Obtener datos climáticos recientes
        climate_data_result = session.execute(
            select(EnvironmentReading)
            .order_by(desc(EnvironmentReading.measured_at))
            .limit(10)
        )
        climate_data = climate_data_result.unique().scalars().all()
        
        # Obtener sensores activos
        sensors_result = session.execute(
            select(Sensor)
            .options(joinedload(Sensor.sensor_type))
            .where(Sensor.active == True)
        )
        active_sensors = sensors_result.unique().scalars().all()
        
        print(f"📊 Datos para gráficas - Clima: {len(climate_data)} registros, Sensores: {len(active_sensors)}")
        
        session.close()
        
        # GENERAR GRÁFICAS COMO IMÁGENES
        print("=== GENERANDO GRAFICAS PARA PDF ===")
        chart_paths, sensor_charts = generate_simulated_charts(session)
        
        # Verificar gráficas generadas
        print(f"Graficas generadas - General: {len(chart_paths)}, Sensores: {len(sensor_charts)}")
        
        # Generar PDF con gráficas
        pdf = PDFReport()
        pdf.add_page()
        
        tz = pytz.timezone('America/La_Paz')
        now_local = datetime.now(tz)
        
        # Fecha de generación
        pdf.set_font('Arial', 'I', 10)
        pdf.cell(0, 8, safe_text(f'Generado el: {now_local.strftime("%d/%m/%Y a las %H:%M:%S")} (Hora local Bolivia)'), 0, 1, 'C')
        pdf.ln(5)
        
        # Título principal
        pdf.chapter_title('REPORTE DE GRÁFICAS DEL SISTEMA')
        
        # GRÁFICAS PRINCIPALES - TEMPERATURA Y HUMEDAD
        if chart_paths:
            pdf.chapter_title('📊 GRÁFICAS GENERALES DEL SISTEMA')
            
            # Mostrar gráficas generales
            for title, chart_path in chart_paths:
                if "Temperatura" in title:
                    pdf.set_font('Arial', 'B', 12)
                    pdf.cell(0, 8, safe_text('🌡️ Temperatura General - Últimos 10 minutos'), 0, 1)
                    pdf.ln(2)
                elif "Humedad" in title:
                    pdf.set_font('Arial', 'B', 12)
                    pdf.cell(0, 8, safe_text('💧 Humedad General - Últimos 10 minutos'), 0, 1)
                    pdf.ln(2)
                
                # Añadir la imagen de la gráfica
                pdf.add_chart_image(chart_path, title)
                pdf.ln(5)
        
        # GRÁFICAS DE TODOS LOS SENSORES INDIVIDUALES
        if sensor_charts:
            pdf.add_page()
            pdf.chapter_title('📡 GRÁFICAS DE SENSORES INDIVIDUALES')
            
            for sensor_info in sensor_charts:
                sensor_name = sensor_info['name']
                sensor_type = sensor_info['type']
                sensor_location = sensor_info['location']
                chart_path = sensor_info['chart_path']
                
                # Título del sensor
                pdf.set_font('Arial', 'B', 12)
                
                if sensor_type == "TEMP":
                    pdf.cell(0, 8, safe_text(f'🌡️ {sensor_name} - Temperatura'), 0, 1)
                elif sensor_type == "HUM":
                    pdf.cell(0, 8, safe_text(f'💧 {sensor_name} - Humedad'), 0, 1)
                elif sensor_type == "HYBRID":
                    pdf.cell(0, 8, safe_text(f'🌡️💧 {sensor_name} - Temperatura y Humedad'), 0, 1)
                else:
                    pdf.cell(0, 8, safe_text(f'📊 {sensor_name} - {sensor_type}'), 0, 1)
                
                # Información del sensor
                pdf.set_font('Arial', '', 10)
                pdf.cell(0, 6, safe_text(f'Ubicación: {sensor_location} • Tipo: {sensor_type}'), 0, 1)
                pdf.ln(2)
                
                # Añadir gráfica del sensor
                pdf.add_chart_image(chart_path, f"{sensor_name} - {sensor_info['chart_type']}")
                pdf.ln(8)
                
                # Línea separadora entre sensores (excepto el último)
                if sensor_info != sensor_charts[-1]:
                    pdf.set_draw_color(200, 200, 200)
                    pdf.line(10, pdf.get_y(), 200, pdf.get_y())
                    pdf.ln(5)
        
        else:
            pdf.add_page()
            pdf.chapter_title('📡 SENSORES INDIVIDUALES')
            pdf.set_font('Arial', '', 10)
            pdf.cell(0, 8, safe_text('No hay sensores activos registrados en el sistema'), 0, 1)
            pdf.cell(0, 8, safe_text('Ve a la sección de Gestión de Sensores para registrar nuevos sensores.'), 0, 1)
        
        # Convertir y retornar PDF
        pdf_output = pdf.output(dest='S')
        pdf_bytes = pdf_output.encode('latin-1', 'replace')
        pdf_buffer = BytesIO(pdf_bytes)
        pdf_buffer.seek(0)
        
        filename = f"reporte_graficas_{now_local.strftime('%Y%m%d_%H%M')}.pdf"
        
        print(f"=== REPORTE DE GRÁFICAS GENERADO: {filename} ===")
        
        # Limpiar archivos temporales de gráficas
        try:
            for _, chart_path in chart_paths:
                if os.path.exists(chart_path):
                    os.remove(chart_path)
                    print(f"✓ Archivo temporal limpiado: {chart_path}")
            for sensor_info in sensor_charts:
                if os.path.exists(sensor_info["chart_path"]):
                    os.remove(sensor_info["chart_path"])
                    print(f"✓ Archivo temporal limpiado: {sensor_info['chart_path']}")
        except Exception as e:
            print(f"Error limpiando archivos temporales: {str(e)}")
        
        return StreamingResponse(
            pdf_buffer,
            media_type="application/pdf", 
            headers={"Content-Disposition": f"attachment; filename={filename}"}
        )
        
    except Exception as e:
        print(f"❌ Error generando reporte de gráficas: {str(e)}")
        import traceback
        print(f"Traceback: {traceback.format_exc()}")
        session.close()
        raise HTTPException(status_code=500, detail=f"Error generando reporte de gráficas: {str(e)}")




@router.post("/users")
def generate_users_report(session: Session = Depends(get_db)):
    """Genera reporte SIMPLE de usuarios del sistema - solo tabla"""
    try:
        print("=== INICIANDO GENERACION DE REPORTE DE USUARIOS ===")
        
        # Obtener usuarios con todos los detalles
        users_result = session.execute(select(User))
        users = users_result.unique().scalars().all()
        
        print(f"📊 Usuarios encontrados: {len(users)}")
        
        session.close()
        
        # GENERAR PDF SIMPLE
        pdf = PDFReport()
        pdf.add_page()
        
        tz = pytz.timezone('America/La_Paz')
        now_local = datetime.now(tz)
        
        # Fecha de generación
        pdf.set_font('Arial', 'I', 10)
        pdf.cell(0, 8, safe_text(f'Generado el: {now_local.strftime("%d/%m/%Y a las %H:%M:%S")} (Hora local Bolivia)'), 0, 1, 'C')
        pdf.ln(5)
        
        # Título principal
        pdf.chapter_title('REPORTE DE USUARIOS DEL SISTEMA')
        
        # TABLA DE USUARIOS
        pdf.chapter_title('DETALLE DE USUARIOS REGISTRADOS')
        pdf.set_font('Arial', 'B', 10)
        pdf.cell(60, 8, safe_text('EMAIL'), 1, 0, 'C')
        pdf.cell(40, 8, safe_text('NOMBRE'), 1, 0, 'C')
        pdf.cell(20, 8, safe_text('ACTIVO'), 1, 0, 'C')
        pdf.cell(25, 8, safe_text('VERIFICADO'), 1, 1, 'C')
        
        pdf.set_font('Arial', '', 9)
        for user in users:
            email = user.email or "N/A"
            full_name = getattr(user, 'full_name', 'N/A') or "N/A"
            activo = "Sí" if user.is_active else "No"
            verificado = "Sí" if getattr(user, 'is_verified', False) else "No"
            
            pdf.cell(60, 8, safe_text(email[:25]), 1, 0)
            pdf.cell(40, 8, safe_text(full_name[:18]), 1, 0)
            pdf.cell(20, 8, safe_text(activo), 1, 0, 'C')
            pdf.cell(25, 8, safe_text(verificado), 1, 1, 'C')
        
        # Resumen simple
        pdf.ln(10)
        pdf.set_font('Arial', 'I', 9)
        pdf.cell(0, 6, safe_text(f'Total de usuarios registrados: {len(users)}'), 0, 1)
        
        # Convertir y retornar PDF
        pdf_output = pdf.output(dest='S')
        pdf_bytes = pdf_output.encode('latin-1', 'replace')
        pdf_buffer = BytesIO(pdf_bytes)
        pdf_buffer.seek(0)
        
        filename = f"reporte_usuarios_{now_local.strftime('%Y%m%d_%H%M')}.pdf"
        
        print(f"=== REPORTE DE USUARIOS GENERADO: {filename} ===")
        
        return StreamingResponse(
            pdf_buffer,
            media_type="application/pdf",
            headers={"Content-Disposition": f"attachment; filename={filename}"}
        )
        
    except Exception as e:
        print(f"❌ Error generando reporte de usuarios: {str(e)}")
        import traceback
        print(f"Traceback: {traceback.format_exc()}")
        session.close()
        raise HTTPException(status_code=500, detail=f"Error generando reporte de usuarios: {str(e)}")



@router.post("/plcs")
def generate_plcs_report(session: Session = Depends(get_db)):
    """Genera reporte SIMPLE de dispositivos PLC - solo tabla"""
    try:
        print("=== INICIANDO GENERACION DE REPORTE DE PLCs ===")
        
        # Obtener PLCs con todos los detalles
        plcs_result = session.execute(select(PLC))
        plcs = plcs_result.unique().scalars().all()
        
        print(f"📊 PLCs encontrados: {len(plcs)}")
        
        session.close()
        
        # GENERAR PDF SIMPLE
        pdf = PDFReport()
        pdf.add_page()
        
        tz = pytz.timezone('America/La_Paz')
        now_local = datetime.now(tz)
        
        # Fecha de generación
        pdf.set_font('Arial', 'I', 10)
        pdf.cell(0, 8, safe_text(f'Generado el: {now_local.strftime("%d/%m/%Y a las %H:%M:%S")} (Hora local Bolivia)'), 0, 1, 'C')
        pdf.ln(5)
        
        # Título principal
        pdf.chapter_title('REPORTE DE DISPOSITIVOS PLC')
        
        # TABLA DE PLCs
        pdf.chapter_title('DETALLE DE PLCs REGISTRADOS')
        pdf.set_font('Arial', 'B', 10)
        pdf.cell(40, 8, safe_text('NOMBRE DEL PLC'), 1, 0, 'C')
        pdf.cell(40, 8, safe_text('DIRECCION IP'), 1, 0, 'C')
        pdf.cell(30, 8, safe_text('PROTOCOLO'), 1, 0, 'C')
        pdf.cell(45, 8, safe_text('UBICACION'), 1, 1, 'C')
        
        pdf.set_font('Arial', '', 9)
        for plc in plcs:
            nombre = plc.name or "N/A"
            ip = getattr(plc, 'ip_address', 'N/A') or "N/A"
            protocolo = getattr(plc, 'protocol', 'N/A') or "N/A"
            ubicacion = getattr(plc, 'location', 'N/A') or "N/A"
            
            pdf.cell(40, 8, safe_text(nombre[:18]), 1, 0)
            pdf.cell(40, 8, safe_text(ip[:15]), 1, 0)
            pdf.cell(30, 8, safe_text(protocolo[:12]), 1, 0)
            pdf.cell(45, 8, safe_text(ubicacion[:20]), 1, 1)
        
        # Resumen simple
        pdf.ln(10)
        pdf.set_font('Arial', 'I', 9)
        pdf.cell(0, 6, safe_text(f'Total de PLCs registrados: {len(plcs)}'), 0, 1)
        
        # Convertir y retornar PDF
        pdf_output = pdf.output(dest='S')
        pdf_bytes = pdf_output.encode('latin-1', 'replace')
        pdf_buffer = BytesIO(pdf_bytes)
        pdf_buffer.seek(0)
        
        filename = f"reporte_plcs_{now_local.strftime('%Y%m%d_%H%M')}.pdf"
        
        print(f"=== REPORTE DE PLCs GENERADO: {filename} ===")
        
        return StreamingResponse(
            pdf_buffer,
            media_type="application/pdf",
            headers={"Content-Disposition": f"attachment; filename={filename}"}
        )
        
    except Exception as e:
        print(f"❌ Error generando reporte de PLCs: {str(e)}")
        import traceback
        print(f"Traceback: {traceback.format_exc()}")
        session.close()
        raise HTTPException(status_code=500, detail=f"Error generando reporte de PLCs: {str(e)}")


@router.post("/sensors")
def generate_sensors_report(session: Session = Depends(get_db)):
    """Genera reporte SIMPLE de sensores del sistema - solo tabla"""
    try:
        print("=== INICIANDO GENERACION DE REPORTE DE SENSORES ===")
        
        # Obtener sensores con todos los detalles
        sensors_result = session.execute(
            select(Sensor)
            .options(joinedload(Sensor.sensor_type))
        )
        sensors = sensors_result.unique().scalars().all()
        
        print(f"📊 Sensores encontrados: {len(sensors)}")
        
        session.close()
        
        # GENERAR PDF SIMPLE
        pdf = PDFReport()
        pdf.add_page()
        
        tz = pytz.timezone('America/La_Paz')
        now_local = datetime.now(tz)
        
        # Fecha de generación
        pdf.set_font('Arial', 'I', 10)
        pdf.cell(0, 8, safe_text(f'Generado el: {now_local.strftime("%d/%m/%Y a las %H:%M:%S")} (Hora local Bolivia)'), 0, 1, 'C')
        pdf.ln(5)
        
        # Título principal
        pdf.chapter_title('REPORTE DE SENSORES DEL SISTEMA')
        
        # TABLA DE SENSORES
        pdf.chapter_title('DETALLE DE SENSORES REGISTRADOS')
        pdf.set_font('Arial', 'B', 10)
        pdf.cell(30, 8, safe_text('NOMBRE'), 1, 0, 'C')
        pdf.cell(25, 8, safe_text('TIPO'), 1, 0, 'C')
        pdf.cell(30, 8, safe_text('TAG'), 1, 0, 'C')
        pdf.cell(40, 8, safe_text('UBICACION'), 1, 0, 'C')
        pdf.cell(20, 8, safe_text('UNIDAD'), 1, 1, 'C')
        
        pdf.set_font('Arial', '', 9)
        for sensor in sensors:
            nombre = sensor.name or "N/A"
            tipo = sensor.sensor_type.code if sensor.sensor_type else "N/A"
            tag = getattr(sensor, 'tag_address', 'N/A') or "N/A"
            ubicacion = getattr(sensor, 'location', 'N/A') or "N/A"
            unidad = getattr(sensor, 'unit', 'N/A') or "N/A"
            
            pdf.cell(30, 8, safe_text(nombre[:12]), 1, 0)
            pdf.cell(25, 8, safe_text(tipo[:8]), 1, 0)
            pdf.cell(30, 8, safe_text(tag[:10]), 1, 0)
            pdf.cell(40, 8, safe_text(ubicacion[:18]), 1, 0)
            pdf.cell(20, 8, safe_text(unidad[:6]), 1, 1)
        
        # Resumen simple
        pdf.ln(10)
        pdf.set_font('Arial', 'I', 9)
        pdf.cell(0, 6, safe_text(f'Total de sensores registrados: {len(sensors)}'), 0, 1)
        
        # Convertir y retornar PDF
        pdf_output = pdf.output(dest='S')
        pdf_bytes = pdf_output.encode('latin-1', 'replace')
        pdf_buffer = BytesIO(pdf_bytes)
        pdf_buffer.seek(0)
        
        filename = f"reporte_sensores_{now_local.strftime('%Y%m%d_%H%M')}.pdf"
        
        print(f"=== REPORTE DE SENSORES GENERADO: {filename} ===")
        
        return StreamingResponse(
            pdf_buffer,
            media_type="application/pdf",
            headers={"Content-Disposition": f"attachment; filename={filename}"}
        )
        
    except Exception as e:
        print(f"❌ Error generando reporte de sensores: {str(e)}")
        import traceback
        print(f"Traceback: {traceback.format_exc()}")
        session.close()
        raise HTTPException(status_code=500, detail=f"Error generando reporte de sensores: {str(e)}")




# Puedes continuar agregando más endpoints específicos siguiendo el mismo patrón
# generate-logs, generate-charts, generate-users, generate-plcs, generate-sensors, generate-system

@router.post("/generate-excel-report")
def generate_excel_report(
    weather_data: WeatherData = None,
    session: Session = Depends(get_db)
):
    try:
        # Obtener hora local (Bolivia)
        tz = pytz.timezone('America/La_Paz')
        now_local = datetime.now(tz)
        
        print("=== INICIANDO GENERACION DE REPORTE EXCEL ===")
        
        # Consultas para obtener datos del sistema
        users_result = session.execute(select(User))
        users = users_result.unique().scalars().all()
        
        plcs_result = session.execute(select(PLC))
        plcs = plcs_result.unique().scalars().all()
        
        motors_result = session.execute(select(Motor))
        motors = motors_result.unique().scalars().all()
        
        sensors_result = session.execute(
            select(Sensor).options(selectinload(Sensor.plc), selectinload(Sensor.sensor_type))
        )
        sensors = sensors_result.unique().scalars().all()
        
        climate_result = session.execute(select(EnvironmentReading))
        climate_data = climate_result.unique().scalars().all()

        # 🔥 NUEVO: Obtener datos para alertas del CPD (misma lógica que en PDF)
        cpd_temperature = None
        cpd_humidity = None

        if climate_data:
            latest_climate_data = climate_data[0] if climate_data else None
            if latest_climate_data:
                cpd_temperature = latest_climate_data.temperature
                cpd_humidity = latest_climate_data.humidity

        if cpd_temperature is None and weather_data:
            if hasattr(weather_data, 'system_temperature') and weather_data.system_temperature:
                cpd_temperature = weather_data.system_temperature
                cpd_humidity = weather_data.system_humidity
            else:
                cpd_temperature = round(random.uniform(18, 32), 1)
                cpd_humidity = random.randint(35, 75)

        # 🔥 GENERAR ALERTAS Y LOGS
        cpd_alerts = analyze_cpd_alerts(cpd_temperature, cpd_humidity)
        system_logs = get_system_logs(session)

        print(f"🌡️ Datos CPD para Excel - Temp: {cpd_temperature}°C, Hum: {cpd_humidity}%")
        print(f"🚨 Alertas CPD: {len(cpd_alerts)}")
        print(f"📋 Logs del sistema: {len(system_logs)}")

        # Obtener datos climáticos simulados en tiempo real
        print("Obteniendo datos climaticos simulados...")
        simulated_climate_data = []
        try:
            # Generar datos simulados con horas reales dinámicas
            base_temp = random.uniform(20, 25)
            base_humidity = random.uniform(40, 60)
            
            # Generar horas reales para los últimos 10 minutos
            current_time = datetime.now(tz)
            time_points = []
            
            # Crear 10 puntos de tiempo desde hace 9 minutos hasta ahora
            for i in range(10):
                point_time = current_time - timedelta(minutes=(9 - i))
                time_points.append(point_time)
            
            for i, point_time in enumerate(time_points):
                # Variaciones realistas
                temp_variation = random.uniform(-0.3, 0.3)
                hum_variation = random.uniform(-1, 1)
                
                # Tendencia suave
                trend_factor = (i - 4.5) * 0.1  # Centro en el medio
                
                simulated_temp = round(base_temp + temp_variation + trend_factor, 1)
                simulated_hum = round(base_humidity + hum_variation - (trend_factor * 2), 1)
                
                # Formatear hora en formato 12 horas como en el PDF
                time_str = point_time.strftime("%I:%M").lstrip('0')
                period = point_time.strftime("%p").lower().replace("am", "a. m.").replace("pm", "p. m.")
                formatted_time = f"{time_str} {period}"
                
                simulated_climate_data.append({
                    "time": formatted_time,
                    "temperature": simulated_temp,
                    "humidity": simulated_hum,
                    "timestamp": point_time
                })
            
            print(f"✓ Generados {len(simulated_climate_data)} registros climaticos simulados con horas reales")
            
        except Exception as e:
            print(f"⚠ Error generando datos climaticos simulados: {str(e)}")
            # Fallback con horas fijas pero reales
            current_time = datetime.now(tz)
            for i in range(10):
                point_time = current_time - timedelta(minutes=(9 - i))
                time_str = point_time.strftime("%I:%M").lstrip('0')
                period = point_time.strftime("%p").lower().replace("am", "a. m.").replace("pm", "p. m.")
                formatted_time = f"{time_str} {period}"
                
                simulated_climate_data.append({
                    "time": formatted_time,
                    "temperature": round(random.uniform(20, 25), 1),
                    "humidity": round(random.uniform(40, 60), 1),
                    "timestamp": point_time
                })

        # Generar gráficas simuladas (las mismas que en el PDF)
        print("=== GENERANDO GRAFICAS PARA EXCEL ===")
        chart_paths, sensor_charts = generate_simulated_charts(session)

        # Crear un archivo Excel en memoria
        excel_buffer = BytesIO()
        
        with pd.ExcelWriter(excel_buffer, engine='xlsxwriter') as writer:
            workbook = writer.book
            
            # ===== HOJA 1: RESUMEN DEL SISTEMA =====
            print("Generando hoja de Resumen del Sistema...")
            
            # Calcular estadísticas de los datos simulados
            if simulated_climate_data:
                temps = [item["temperature"] for item in simulated_climate_data]
                hums = [item["humidity"] for item in simulated_climate_data]
                avg_temp = sum(temps) / len(temps)
                avg_hum = sum(hums) / len(hums)
                max_temp = max(temps)
                min_temp = min(temps)
                max_hum = max(hums)
                min_hum = min(hums)
                
                # Obtener el rango de horas reales
                first_time = simulated_climate_data[0]["time"]
                last_time = simulated_climate_data[-1]["time"]
                time_range = f"{first_time} - {last_time}"
            else:
                avg_temp = avg_hum = max_temp = min_temp = max_hum = min_hum = 0
                time_range = "No disponible"
            
            summary_data = {
                'Metrica': [
                    'Fecha y Hora de Generacion',
                    'Total de Usuarios',
                    'Usuarios Activos', 
                    'Usuarios Inactivos',
                    'Tasa de Actividad (%)',
                    'Total de PLCs',
                    'Total de Sensores',
                    'Sensores Activos',
                    'Sensores Inactivos',
                    'Tasa de Operacion Sensores (%)',
                    'Total de Motores',
                    'Registros Climaticos Historicos',
                    'Datos Climaticos Simulados (Actuales)',
                    'Periodo de Tiempo Simulado',
                    'Temperatura Promedio Actual (°C)',
                    'Humedad Promedio Actual (%)',
                    'Temperatura Maxima Actual (°C)',
                    'Temperatura Minima Actual (°C)',
                    'Estado General del Sistema'
                ],
                'Valor': [
                    now_local.strftime("%d/%m/%Y %H:%M:%S"),
                    len(users),
                    len([u for u in users if u.is_active]),
                    len([u for u in users if not u.is_active]),
                    f"{(len([u for u in users if u.is_active])/len(users)*100) if users else 0:.1f}",
                    len(plcs),
                    len(sensors),
                    len([s for s in sensors if s.active]),
                    len([s for s in sensors if not s.active]),
                    f"{(len([s for s in sensors if s.active])/len(sensors)*100) if sensors else 0:.1f}",
                    len(motors),
                    len(climate_data),
                    f"{len(simulated_climate_data)} registros recientes",
                    time_range,
                    f"{avg_temp:.1f}" if simulated_climate_data else "N/A",
                    f"{avg_hum:.1f}" if simulated_climate_data else "N/A",
                    f"{max_temp:.1f}" if simulated_climate_data else "N/A",
                    f"{min_temp:.1f}" if simulated_climate_data else "N/A",
                    'OPTIMO' if len([s for s in sensors if s.active]) > 0 else 'REVISION REQUERIDA'
                ]
            }
            
            df_summary = pd.DataFrame(summary_data)
            df_summary.to_excel(writer, sheet_name='Resumen Sistema', index=False)
            
            # Formatear la hoja de resumen
            worksheet_summary = writer.sheets['Resumen Sistema']
            worksheet_summary.set_column('A:A', 35)
            worksheet_summary.set_column('B:B', 25)
            
            # ===== HOJA 2: USUARIOS =====
            print("Generando hoja de Usuarios...")
            users_data = []
            for user in users:
                users_data.append({
                    'ID': str(user.id),
                    'Email': user.email,
                    'Nombre Completo': user.full_name or 'No especificado',
                    'Activo': 'SI' if user.is_active else 'NO',
                    'Super Usuario': 'SI' if user.is_superuser else 'NO',
                    'Verificado': 'SI' if user.is_verified else 'NO',
                    'Fecha de Registro': user.created_at.strftime("%d/%m/%Y %H:%M") if hasattr(user, 'created_at') and user.created_at else 'N/A'
                })
            
            if users_data:
                df_users = pd.DataFrame(users_data)
                df_users.to_excel(writer, sheet_name='Usuarios', index=False)
                
                worksheet_users = writer.sheets['Usuarios']
                worksheet_users.set_column('A:A', 36)  # ID
                worksheet_users.set_column('B:B', 30)  # Email
                worksheet_users.set_column('C:C', 25)  # Nombre
                worksheet_users.set_column('D:F', 12)  # Estados
                worksheet_users.set_column('G:G', 20)  # Fecha
            else:
                pd.DataFrame({'Mensaje': ['No hay usuarios registrados']}).to_excel(writer, sheet_name='Usuarios', index=False)
            
            # ===== HOJA 3: SENSORES =====
            print("Generando hoja de Sensores...")
            sensors_data = []
            for sensor in sensors:
                sensors_data.append({
                    'ID Sensor': sensor.sensor_id,
                    'Nombre': sensor.name or 'Sin nombre',
                    'Tipo': sensor.sensor_type.code if sensor.sensor_type else 'No especificado',
                    'Tag Address': sensor.tag_address or 'No especificado',
                    'Ubicacion': sensor.location or 'No especificada',
                    'Unidad': sensor.unit or 'N/A',
                    'Activo': 'SI' if sensor.active else 'NO',
                    'PLC Asociado': sensor.plc.name if sensor.plc else 'No asignado',
                    'Offset Calibracion': sensor.calibration_offset or 0,
                    'Fecha Creacion': sensor.created_at.strftime("%d/%m/%Y %H:%M") if sensor.created_at else 'N/A'
                })
            
            if sensors_data:
                df_sensors = pd.DataFrame(sensors_data)
                df_sensors.to_excel(writer, sheet_name='Sensores', index=False)
                
                worksheet_sensors = writer.sheets['Sensores']
                worksheet_sensors.set_column('A:A', 10)  # ID
                worksheet_sensors.set_column('B:B', 25)  # Nombre
                worksheet_sensors.set_column('C:C', 15)  # Tipo
                worksheet_sensors.set_column('D:D', 20)  # Tag
                worksheet_sensors.set_column('E:E', 25)  # Ubicacion
                worksheet_sensors.set_column('F:F', 10)  # Unidad
                worksheet_sensors.set_column('G:G', 8)   # Activo
                worksheet_sensors.set_column('H:H', 20)  # PLC
                worksheet_sensors.set_column('I:I', 15)  # Offset
                worksheet_sensors.set_column('J:J', 18)  # Fecha
            else:
                pd.DataFrame({'Mensaje': ['No hay sensores registrados']}).to_excel(writer, sheet_name='Sensores', index=False)
            
            # ===== HOJA 4: PLCs =====
            print("Generando hoja de PLCs...")
            plcs_data = []
            for plc in plcs:
                # Contar sensores asociados a este PLC
                sensor_count = len([s for s in sensors if s.plc_id == plc.plc_id])
                
                # Manejar metadatos de forma segura
                metadata_str = 'Sin metadatos'
                if plc.metadata:
                    try:
                        # Si metadata es un diccionario
                        if isinstance(plc.metadata, dict):
                            metadata_str = json.dumps(plc.metadata, ensure_ascii=False)
                        # Si metadata es un string
                        elif isinstance(plc.metadata, str):
                            metadata_str = plc.metadata
                        # Si es otro tipo, convertirlo a string
                        else:
                            metadata_str = str(plc.metadata)
                    except Exception as e:
                        metadata_str = f"Error serializando: {str(e)}"
                
                plcs_data.append({
                    'ID PLC': plc.plc_id,
                    'Nombre': plc.name,
                    'Direccion IP': plc.ip_address or 'No especificada',
                    'Protocolo': plc.protocol or 'No especificado',
                    'Ubicacion': plc.location or 'No especificada',
                    'Sensores Asociados': sensor_count,
                    'Metadatos': metadata_str,
                    'Fecha Creacion': plc.created_at.strftime("%d/%m/%Y %H:%M") if plc.created_at else 'N/A'
                })
            
            if plcs_data:
                df_plcs = pd.DataFrame(plcs_data)
                df_plcs.to_excel(writer, sheet_name='PLCs', index=False)
                
                worksheet_plcs = writer.sheets['PLCs']
                worksheet_plcs.set_column('A:A', 8)   # ID
                worksheet_plcs.set_column('B:B', 20)  # Nombre
                worksheet_plcs.set_column('C:C', 15)  # IP
                worksheet_plcs.set_column('D:D', 12)  # Protocolo
                worksheet_plcs.set_column('E:E', 20)  # Ubicacion
                worksheet_plcs.set_column('F:F', 15)  # Sensores
                worksheet_plcs.set_column('G:G', 25)  # Metadatos
                worksheet_plcs.set_column('H:H', 18)  # Fecha
            else:
                pd.DataFrame({'Mensaje': ['No hay PLCs registrados']}).to_excel(writer, sheet_name='PLCs', index=False)
            
            # ===== HOJA 5: MOTORES =====
            print("Generando hoja de Motores...")
            motors_data = []
            for motor in motors:
                motors_data.append({
                    'ID Motor': motor.motor_id,
                    'Nombre': motor.name,
                    'Ubicacion': motor.location or 'No especificada',
                    'Direccion Bobina': motor.coil_address or 'No especificada',
                    'Descripcion': motor.description or 'Sin descripcion',
                    'PLC Asociado': motor.plc.name if motor.plc else 'No asignado',
                    'Estado': 'ACTIVO',
                    'Fecha Creacion': motor.created_at.strftime("%d/%m/%Y %H:%M") if motor.created_at else 'N/A'
                })
            
            if motors_data:
                df_motors = pd.DataFrame(motors_data)
                df_motors.to_excel(writer, sheet_name='Motores', index=False)
                
                worksheet_motors = writer.sheets['Motores']
                worksheet_motors.set_column('A:A', 8)   # ID
                worksheet_motors.set_column('B:B', 20)  # Nombre
                worksheet_motors.set_column('C:C', 20)  # Ubicacion
                worksheet_motors.set_column('D:D', 18)  # Bobina
                worksheet_motors.set_column('E:E', 25)  # Descripcion
                worksheet_motors.set_column('F:F', 20)  # PLC
                worksheet_motors.set_column('G:G', 10)  # Estado
                worksheet_motors.set_column('H:H', 18)  # Fecha
            else:
                pd.DataFrame({'Mensaje': ['No hay motores registrados']}).to_excel(writer, sheet_name='Motores', index=False)

            # ===== HOJA 6: DATOS CLIMATICOS SIMULADOS EN TIEMPO REAL =====
            print("Generando hoja de Datos Climaticos Simulados...")
            if simulated_climate_data:
                # Obtener información de todos los sensores activos
                temp_sensors = [s for s in sensors if s.sensor_type and s.sensor_type.code in ["TEMP", "HYBRID"] and s.active]
                hum_sensors = [s for s in sensors if s.sensor_type and s.sensor_type.code in ["HUM", "HYBRID"] and s.active]
                
                # Crear DataFrame con los datos simulados para cada sensor
                simulated_data = []
                
                # CORRECCIÓN: Generar datos para TODOS los sensores híbridos, no solo el primero
                hybrid_sensors = [s for s in sensors if s.sensor_type and s.sensor_type.code == "HYBRID" and s.active]

                for hybrid_sensor in hybrid_sensors:
                    for i, record in enumerate(simulated_climate_data):
                        hybrid_source = f"Sensor: {hybrid_sensor.name} ({hybrid_sensor.sensor_type.code})"
                        if hybrid_sensor.location:
                            hybrid_source += f" - {hybrid_sensor.location}"
                        
                        # Determinar tendencia
                        if i > 0:
                            prev_temp = simulated_climate_data[i-1]["temperature"]
                            current_temp = record["temperature"]
                            if current_temp > prev_temp:
                                trend = 'Ascendente'
                            elif current_temp < prev_temp:
                                trend = 'Descendente'
                            else:
                                trend = 'Estable'
                        else:
                            trend = 'Estable'
                        
                        # Añadir pequeñas variaciones para hacer único cada sensor híbrido
                        temp_variation = random.uniform(-0.2, 0.2)
                        hum_variation = random.uniform(-0.5, 0.5)
                        
                        simulated_data.append({
                            'N°': len(simulated_data) + 1,
                            'Hora': record["time"],
                            'Temperatura (°C)': round(record["temperature"] + temp_variation, 1),
                            'Fuente Temperatura': hybrid_source,
                            'Humedad (%)': round(record["humidity"] + hum_variation, 1),
                            'Fuente Humedad': hybrid_source,
                            'Tipo de Dato': 'SIMULADO',
                            'Tendencia': trend
                        })
                
                # Datos de sensores de temperatura individuales
                temp_only_sensors = [s for s in temp_sensors if s.sensor_type and s.sensor_type.code == "TEMP" and s.active]
                for temp_sensor in temp_only_sensors:
                    for i, record in enumerate(simulated_climate_data):
                        temp_source = f"Sensor: {temp_sensor.name} ({temp_sensor.sensor_type.code})"
                        if temp_sensor.location:
                            temp_source += f" - {temp_sensor.location}"
                        
                        # Generar datos ligeramente diferentes para cada sensor
                        temp_variation = random.uniform(-0.3, 0.3)
                        adjusted_temp = record["temperature"] + temp_variation
                        
                        # Determinar tendencia
                        if i > 0:
                            prev_temp = simulated_climate_data[i-1]["temperature"] + temp_variation
                            current_temp = adjusted_temp
                            if current_temp > prev_temp:
                                trend = 'Ascendente'
                            elif current_temp < prev_temp:
                                trend = 'Descendente'
                            else:
                                trend = 'Estable'
                        else:
                            trend = 'Estable'
                        
                        simulated_data.append({
                            'N°': len(simulated_data) + 1,
                            'Hora': record["time"],
                            'Temperatura (°C)': round(adjusted_temp, 1),
                            'Fuente Temperatura': temp_source,
                            'Humedad (%)': 'N/A',
                            'Fuente Humedad': 'No aplica - Sensor de temperatura',
                            'Tipo de Dato': 'SIMULADO',
                            'Tendencia': trend
                        })
                
                # Datos de sensores de humedad individuales
                hum_only_sensors = [s for s in hum_sensors if s.sensor_type and s.sensor_type.code == "HUM" and s.active]
                for hum_sensor in hum_only_sensors:
                    for i, record in enumerate(simulated_climate_data):
                        hum_source = f"Sensor: {hum_sensor.name} ({hum_sensor.sensor_type.code})"
                        if hum_sensor.location:
                            hum_source += f" - {hum_sensor.location}"
                        
                        # Generar datos ligeramente diferentes para cada sensor
                        hum_variation = random.uniform(-1, 1)
                        adjusted_hum = record["humidity"] + hum_variation
                        
                        # Determinar tendencia
                        if i > 0:
                            prev_hum = simulated_climate_data[i-1]["humidity"] + hum_variation
                            current_hum = adjusted_hum
                            if current_hum > prev_hum:
                                trend = 'Ascendente'
                            elif current_hum < prev_hum:
                                trend = 'Descendente'
                            else:
                                trend = 'Estable'
                        else:
                            trend = 'Estable'
                        
                        simulated_data.append({
                            'N°': len(simulated_data) + 1,
                            'Hora': record["time"],
                            'Temperatura (°C)': 'N/A',
                            'Fuente Temperatura': 'No aplica - Sensor de humedad',
                            'Humedad (%)': round(adjusted_hum, 1),
                            'Fuente Humedad': hum_source,
                            'Tipo de Dato': 'SIMULADO',
                            'Tendencia': trend
                        })
                
                df_simulated = pd.DataFrame(simulated_data)
                df_simulated.to_excel(writer, sheet_name='Datos Climaticos Simulados', index=False)
                
                worksheet_simulated = writer.sheets['Datos Climaticos Simulados']
                worksheet_simulated.set_column('A:A', 8)   # N°
                worksheet_simulated.set_column('B:B', 12)  # Hora
                worksheet_simulated.set_column('C:C', 15)  # Temperatura
                worksheet_simulated.set_column('D:D', 40)  # Fuente Temperatura
                worksheet_simulated.set_column('E:E', 15)  # Humedad
                worksheet_simulated.set_column('F:F', 40)  # Fuente Humedad
                worksheet_simulated.set_column('G:G', 12)  # Tipo de Dato
                worksheet_simulated.set_column('H:H', 15)  # Tendencia
                
                # Agregar información de sensores disponibles
                row_info = len(simulated_data) + 3
                worksheet_simulated.write(f'A{row_info}', 'INFORMACION DE SENSORES:')
                row_info += 1
                
                # Mostrar sensores de temperatura
                if temp_sensors:
                    worksheet_simulated.write(f'A{row_info}', 'Sensores de Temperatura Disponibles:')
                    row_info += 1
                    for sensor in temp_sensors:
                        worksheet_simulated.write(f'A{row_info}', f'- {sensor.name} ({sensor.sensor_type.code})')
                        worksheet_simulated.write(f'B{row_info}', f'Ubicacion: {sensor.location or "No especificada"}')
                        worksheet_simulated.write(f'C{row_info}', f'Tag: {sensor.tag_address or "No especificado"}')
                        worksheet_simulated.write(f'D{row_info}', f'Estado: {"ACTIVO" if sensor.active else "INACTIVO"}')
                        row_info += 1
                else:
                    worksheet_simulated.write(f'A{row_info}', '- No hay sensores de temperatura activos')
                    row_info += 1
                
                row_info += 1  # Espacio
                
                # Mostrar sensores de humedad
                if hum_sensors:
                    worksheet_simulated.write(f'A{row_info}', 'Sensores de Humedad Disponibles:')
                    row_info += 1
                    for sensor in hum_sensors:
                        worksheet_simulated.write(f'A{row_info}', f'- {sensor.name} ({sensor.sensor_type.code})')
                        worksheet_simulated.write(f'B{row_info}', f'Ubicacion: {sensor.location or "No especificada"}')
                        worksheet_simulated.write(f'C{row_info}', f'Tag: {sensor.tag_address or "No especificado"}')
                        worksheet_simulated.write(f'D{row_info}', f'Estado: {"ACTIVO" if sensor.active else "INACTIVO"}')
                        row_info += 1
                else:
                    worksheet_simulated.write(f'A{row_info}', '- No hay sensores de humedad activos')
                    row_info += 1
                
                # Mostrar resumen de datos generados
                row_info += 2
                worksheet_simulated.write(f'A{row_info}', 'RESUMEN DE DATOS GENERADOS:')
                row_info += 1
                worksheet_simulated.write(f'A{row_info}', f'- Total de registros: {len(simulated_data)}')
                row_info += 1
                worksheet_simulated.write(f'A{row_info}', f'- Periodo de tiempo: {simulated_climate_data[0]["time"]} - {simulated_climate_data[-1]["time"]}')
                row_info += 1
                worksheet_simulated.write(f'A{row_info}', f'- Sensores hibridos: {len(hybrid_sensors)}')
                row_info += 1
                worksheet_simulated.write(f'A{row_info}', f'- Sensores de temperatura: {len(temp_only_sensors)}')
                row_info += 1
                worksheet_simulated.write(f'A{row_info}', f'- Sensores de humedad: {len(hum_only_sensors)}')
                
                # Agregar nota informativa general
                row_info += 2
                worksheet_simulated.write(f'A{row_info}', 'INFORMACION GENERAL:')
                row_info += 1
                worksheet_simulated.write(f'A{row_info}', '- Los datos son simulados basados en sensores del sistema')
                row_info += 1
                worksheet_simulated.write(f'A{row_info}', f'- Representan lecturas desde {simulated_climate_data[0]["time"]} hasta {simulated_climate_data[-1]["time"]}')
                row_info += 1
                worksheet_simulated.write(f'A{row_info}', '- Se simulan variaciones realistas de temperatura/humedad')
                row_info += 1
                worksheet_simulated.write(f'A{row_info}', '- Cada sensor muestra datos unicos con pequenas variaciones')
                row_info += 1
                worksheet_simulated.write(f'A{row_info}', '- Las horas reflejan el momento real de generacion del reporte')
                
            else:
                pd.DataFrame({'Mensaje': ['No hay datos climaticos simulados disponibles']}).to_excel(writer, sheet_name='Datos Climaticos Simulados', index=False)
            
            # ===== HOJA 7: DATOS CLIMATICOS HISTORICOS =====
            print("Generando hoja de Datos Climaticos Historicos...")
            if climate_data:
                climate_records = []
                for record in climate_data[-100:]:  # Últimos 100 registros
                    if record.measured_at:
                        if record.measured_at.tzinfo is None:
                            measured_utc = record.measured_at.replace(tzinfo=timezone.utc)
                            measured_local = measured_utc.astimezone(tz)
                        else:
                            measured_local = record.measured_at.astimezone(tz)
                        measure_time = measured_local.strftime("%d/%m/%Y %H:%M")
                    else:
                        measure_time = 'N/A'
                    
                    climate_records.append({
                        'ID Registro': record.env_reading_id,
                        'Sensor ID': record.sensor_id,
                        'Fecha Medicion': measure_time,
                        'Temperatura (°C)': record.temperature,
                        'Humedad (%)': record.humidity,
                        'Punto de Rocio': record.dew_point,
                        'Calidad': record.quality or 'N/A',
                        'Valor Crudo': record.raw_value or 'N/A',
                        'Fecha Creacion': record.created_at.strftime("%d/%m/%Y %H:%M") if record.created_at else 'N/A'
                    })
                
                df_climate = pd.DataFrame(climate_records)
                df_climate.to_excel(writer, sheet_name='Datos Climaticos Historicos', index=False)
                
                worksheet_climate = writer.sheets['Datos Climaticos Historicos']
                worksheet_climate.set_column('A:A', 10)  # ID Registro
                worksheet_climate.set_column('B:B', 8)   # Sensor ID
                worksheet_climate.set_column('C:C', 18)  # Fecha Medicion
                worksheet_climate.set_column('D:D', 15)  # Temperatura
                worksheet_climate.set_column('E:E', 12)  # Humedad
                worksheet_climate.set_column('F:F', 15)  # Punto Rocio
                worksheet_climate.set_column('G:G', 10)  # Calidad
                worksheet_climate.set_column('H:H', 12)  # Valor Crudo
                worksheet_climate.set_column('I:I', 18)  # Fecha Creacion
            else:
                pd.DataFrame({'Mensaje': ['No hay datos climaticos historicos registrados']}).to_excel(writer, sheet_name='Datos Climaticos Historicos', index=False)
            
            # ===== HOJA 8: GRAFICAS DE DATOS =====
            print("Generando hoja de Graficas...")
            
            # Crear hoja para gráficas
            worksheet_charts = workbook.add_worksheet('Graficas')
            
            # Escribir encabezado
            worksheet_charts.write('A1', 'GRAFICAS DE MONITOREO - SISTEMA DE SENSORES')
            worksheet_charts.write('A2', f'Generado el: {now_local.strftime("%d/%m/%Y a las %H:%M:%S")}')
            worksheet_charts.write('A3', f'Datos simulados - Periodo: {simulated_climate_data[0]["time"]} - {simulated_climate_data[-1]["time"]}' if simulated_climate_data else 'Datos simulados para demostracion')
            
            # Insertar gráficas generales
            row = 4
            if chart_paths:
                worksheet_charts.write(row, 0, 'GRAFICAS GENERALES DEL SISTEMA:')
                row += 1
                
                for title, chart_path in chart_paths:
                    if os.path.exists(chart_path):
                        try:
                            # Insertar título de la gráfica
                            worksheet_charts.write(row, 0, title)
                            row += 1
                            
                            # Insertar imagen de la gráfica
                            worksheet_charts.insert_image(f'A{row}', chart_path, {
                                'x_scale': 0.5,
                                'y_scale': 0.5,
                                'object_position': 1
                            })
                            
                            # Avanzar filas según el tamaño de la imagen
                            row += 20  # Espacio para la imagen
                            row += 2   # Espacio adicional
                            
                            print(f"✓ Grafica insertada en Excel: {title}")
                        except Exception as e:
                            print(f"✗ Error insertando grafica {title}: {str(e)}")
                            worksheet_charts.write(row, 0, f"Error cargando grafica: {title}")
                            row += 2
                    else:
                        worksheet_charts.write(row, 0, f"Grafica no disponible: {title}")
                        row += 2
            
            # Insertar gráficas de sensores individuales
            if sensor_charts:
                worksheet_charts.write(row, 0, 'GRAFICAS DE SENSORES INDIVIDUALES:')
                row += 1
                
                for sensor_info in sensor_charts:
                    if os.path.exists(sensor_info["chart_path"]):
                        try:
                            # Información del sensor
                            worksheet_charts.write(row, 0, f'Sensor: {sensor_info["name"]}')
                            worksheet_charts.write(row + 1, 0, f'Tipo: {sensor_info["type"]}')
                            worksheet_charts.write(row + 2, 0, f'Tag: {sensor_info["tag"]}')
                            worksheet_charts.write(row + 3, 0, f'Ubicacion: {sensor_info["location"]}')
                            
                            # Insertar imagen de la gráfica
                            worksheet_charts.insert_image(f'A{row + 4}', sensor_info["chart_path"], {
                                'x_scale': 0.5,
                                'y_scale': 0.5,
                                'object_position': 1
                            })
                            
                            # Avanzar filas según el tamaño de la imagen
                            row += 24  # Espacio para información + imagen
                            row += 2   # Espacio adicional
                            
                            print(f"✓ Grafica de sensor insertada en Excel: {sensor_info['name']}")
                        except Exception as e:
                            print(f"✗ Error insertando grafica de sensor {sensor_info['name']}: {str(e)}")
                            worksheet_charts.write(row, 0, f"Error cargando grafica del sensor: {sensor_info['name']}")
                            row += 2
                    else:
                        worksheet_charts.write(row, 0, f"Grafica no disponible para sensor: {sensor_info['name']}")
                        row += 2
            
            # Ajustar el ancho de la columna
            worksheet_charts.set_column('A:A', 50)
            
            # ===== HOJA 9: ESTADISTICAS AVANZADAS =====
            print("Generando hoja de Estadisticas Avanzadas...")
            
            # Obtener tipos de sensor únicos
            sensor_types = {}
            for sensor in sensors:
                if sensor.sensor_type:
                    type_name = sensor.sensor_type.code
                    if type_name not in sensor_types:
                        sensor_types[type_name] = 0
                    sensor_types[type_name] += 1
            
            # Obtener ubicaciones únicas
            locations = set()
            for sensor in sensors:
                if sensor.location:
                    locations.add(sensor.location)
            for plc in plcs:
                if plc.location:
                    locations.add(plc.location)
            for motor in motors:
                if motor.location:
                    locations.add(motor.location)
            
            # Estadísticas de datos simulados
            sim_stats = []
            sensor_info = []
            time_range_info = ""
            if simulated_climate_data:
                temps = [item["temperature"] for item in simulated_climate_data]
                hums = [item["humidity"] for item in simulated_climate_data]
                
                # Información de sensores fuente
                temp_sensors = [s for s in sensors if s.sensor_type and s.sensor_type.code in ["TEMP", "HYBRID"] and s.active]
                hum_sensors = [s for s in sensors if s.sensor_type and s.sensor_type.code in ["HUM", "HYBRID"] and s.active]
                
                temp_source = f"{len(temp_sensors)} sensor(es) TEMP/HYBRID" if temp_sensors else "Simulacion general"
                hum_source = f"{len(hum_sensors)} sensor(es) HUM/HYBRID" if hum_sensors else "Simulacion general"
                time_range_info = f"{simulated_climate_data[0]['time']} - {simulated_climate_data[-1]['time']}"
                
                sim_stats = [
                    f"Promedio: {sum(temps)/len(temps):.1f}°C",
                    f"Rango: {min(temps):.1f}°C - {max(temps):.1f}°C",
                    f"Promedio: {sum(hums)/len(hums):.1f}%",
                    f"Rango: {min(hums):.1f}% - {max(hums):.1f}%",
                    f"Tendencia: {'Ascendente' if temps[-1] > temps[0] else 'Descendente' if temps[-1] < temps[0] else 'Estable'}"
                ]
                
                sensor_info = [
                    temp_source,
                    hum_source,
                    f"Datos basados en {len(simulated_climate_data)} lecturas recientes"
                ]
            else:
                sim_stats = ["No disponible", "No disponible", "No disponible", "No disponible", "No disponible"]
                sensor_info = ["No disponible", "No disponible", "No disponible"]
                time_range_info = "No disponible"
            
            stats_data = {
                'Categoria': [
                    'Datos Climaticos Simulados (Actuales)',
                    'Periodo de Tiempo Simulado',
                    'Fuente de Temperatura',
                    'Fuente de Humedad',
                    'Temperatura Simulada',
                    'Humedad Simulada',
                    'Distribucion de Sensores por Tipo',
                    'Eficiencia del Sistema',
                    'Cobertura Geografica',
                    'Tendencias Temporales',
                    'Resumen de Dispositivos',
                    'Estado de Componentes',
                    'Capacidad de Almacenamiento'
                ],
                'Metrica': [
                    f'{len(simulated_climate_data)} registros recientes',
                    time_range_info,
                    sensor_info[0],
                    sensor_info[1],
                    sim_stats[0],
                    sim_stats[2],
                    'Tipos de sensores y sus cantidades',
                    'Tasa de operacion general del sistema',
                    'Ubicaciones con dispositivos activos',
                    'Registros historicos disponibles',
                    'Resumen por categoria de dispositivo',
                    'Estado de salud del sistema',
                    'Uso de recursos de datos'
                ],
                'Detalle': [
                    sensor_info[2],
                    'Horas reales basadas en momento de generacion',
                    'Sensores activos de temperatura/hibridos',
                    'Sensores activos de humedad/hibridos',
                    sim_stats[1],
                    sim_stats[3],
                    ', '.join([f"{sensor_type}: {count}" for sensor_type, count in sensor_types.items()]),
                    f"{((len([s for s in sensors if s.active]) + len([u for u in users if u.is_active])) / (len(sensors) + len(users)) * 100):.1f}%",
                    ', '.join(list(locations)) if locations else 'No especificadas',
                    f"{len(climate_data)} registros desde {climate_data[0].created_at.strftime('%d/%m/%Y') if climate_data else 'N/A'}",
                    f"PLCs: {len(plcs)}, Sensores: {len(sensors)}, Motores: {len(motors)}, Usuarios: {len(users)}",
                    f"Sensores activos: {len([s for s in sensors if s.active])}/{len(sensors)} ({len([s for s in sensors if s.active])/len(sensors)*100 if sensors else 0:.1f}%)",
                    f"Capacidad utilizada: {len(climate_data)} registros ambientales"
                ]
            }
            
            df_stats = pd.DataFrame(stats_data)
            df_stats.to_excel(writer, sheet_name='Estadisticas', index=False)
            
            worksheet_stats = writer.sheets['Estadisticas']
            worksheet_stats.set_column('A:A', 30)  # Categoria
            worksheet_stats.set_column('B:B', 30)  # Metrica
            worksheet_stats.set_column('C:C', 50)  # Detalle

            # ===== HOJA 10: ALERTAS DEL SISTEMA CPD =====
            print("Generando hoja de Alertas del CPD...")

            if cpd_alerts:
                alerts_data = []
                for i, alert in enumerate(cpd_alerts, 1):
                    alerts_data.append({
                        'N°': i,
                        'Tipo': alert['type'],
                        'Icono': alert['icon'],
                        'Severidad': alert['severity'],
                        'Mensaje': alert['message'],
                        'Temperatura CPD': cpd_temperature,
                        'Humedad CPD': cpd_humidity
                    })
                
                df_alerts = pd.DataFrame(alerts_data)
                df_alerts.to_excel(writer, sheet_name='Alertas CPD', index=False)
            
                
                worksheet_alerts = writer.sheets['Alertas CPD']
                worksheet_alerts.set_column('A:A', 8)   # N°
                worksheet_alerts.set_column('B:B', 12)  # Tipo
                worksheet_alerts.set_column('C:C', 8)   # Icono
                worksheet_alerts.set_column('D:D', 12)  # Severidad
                worksheet_alerts.set_column('E:E', 60)  # Mensaje
                worksheet_alerts.set_column('F:F', 15)  # Temperatura
                worksheet_alerts.set_column('G:G', 12)  # Humedad
                
                # Resumen de alertas
                summary_row = len(cpd_alerts) + 3
                worksheet_alerts.write(f'A{summary_row}', 'RESUMEN DE ALERTAS:')
                worksheet_alerts.write(f'A{summary_row + 1}', f'- Temperatura CPD: {cpd_temperature}°C')
                worksheet_alerts.write(f'A{summary_row + 2}', f'- Humedad CPD: {cpd_humidity}%')
                worksheet_alerts.write(f'A{summary_row + 3}', f'- Total de alertas: {len(cpd_alerts)}')
                
                critical_count = len([a for a in cpd_alerts if a['type'] == 'CRITICA'])
                alert_count = len([a for a in cpd_alerts if a['type'] == 'ALERTA'])
                warning_count = len([a for a in cpd_alerts if a['type'] == 'AVISO'])
                
                if critical_count > 0:
                    worksheet_alerts.write(f'A{summary_row + 4}', f'- Alertas CRITICAS: {critical_count}')
                if alert_count > 0:
                    worksheet_alerts.write(f'A{summary_row + 5}', f'- Alertas MEDIAS: {alert_count}')
                if warning_count > 0:
                    worksheet_alerts.write(f'A{summary_row + 6}', f'- Avisos: {warning_count}')
            else:
                pd.DataFrame({
                    'Estado': ['No hay alertas activas'],
                    'Mensaje': ['El sistema CPD opera dentro de parametros normales'],
                    'Temperatura': [cpd_temperature],
                    'Humedad': [cpd_humidity]
                }).to_excel(writer, sheet_name='Alertas CPD', index=False)

            # ===== HOJA 11: LOGS DEL SISTEMA =====
            print("Generando hoja de Logs del Sistema...")

            if system_logs:
                logs_data = []
                for log in system_logs:
                    logs_data.append({
                        'Timestamp': log['timestamp'].strftime("%Y-%m-%d %H:%M:%S") if isinstance(log['timestamp'], datetime) else str(log['timestamp']),
                        'Nivel': log['level'],
                        'Modulo': log['module'],
                        'Mensaje': log['message']
                    })
                
                df_logs = pd.DataFrame(logs_data)
                df_logs.to_excel(writer, sheet_name='Logs Sistema', index=False)
                
                worksheet_logs = writer.sheets['Logs Sistema']
                worksheet_logs.set_column('A:A', 20)  # Timestamp
                worksheet_logs.set_column('B:B', 12)  # Nivel
                worksheet_logs.set_column('C:C', 15)  # Modulo
                worksheet_logs.set_column('D:D', 60)  # Mensaje
            else:
                pd.DataFrame({'Mensaje': ['No hay logs disponibles del sistema']}).to_excel(writer, sheet_name='Logs Sistema', index=False)

        # Limpiar archivos temporales de gráficas
        try:
            for _, chart_path in chart_paths:
                if os.path.exists(chart_path):
                    os.remove(chart_path)
                    print(f"✓ Archivo temporal limpiado: {chart_path}")
            for sensor_info in sensor_charts:
                if os.path.exists(sensor_info["chart_path"]):
                    os.remove(sensor_info["chart_path"])
                    print(f"✓ Archivo temporal limpiado: {sensor_info['chart_path']}")
        except Exception as e:
            print(f"Error limpiando archivos temporales: {str(e)}")

        # Preparar el archivo para descarga
        excel_buffer.seek(0)
        filename = f"backup_sistema_completo_{now_local.strftime('%Y%m%d_%H%M')}.xlsx"
        
        print("=== REPORTE EXCEL CON DATOS SIMULADOS GENERADO EXITOSAMENTE ===")
        
        return StreamingResponse(
            excel_buffer,
            media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            headers={"Content-Disposition": f"attachment; filename={filename}"}
        )

    except Exception as e:
        print(f"❌ Error generando reporte Excel: {str(e)}")
        import traceback
        print(f"Traceback completo: {traceback.format_exc()}")
        raise HTTPException(
            status_code=500, 
            detail=f"Error generando reporte Excel: {str(e)}"
        )