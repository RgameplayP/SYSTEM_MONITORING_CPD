from fastapi import APIRouter
from datetime import datetime, timedelta
import random

router = APIRouter(prefix="/climate", tags=["climate"])

# Datos persistentes en memoria del servidor
climate_data_store = {
    "base_temp": None,
    "base_humidity": None,
    "last_update": None,
    "data": []
}

@router.get("/data")
async def get_climate_data():
    """Devuelve datos simulados de temperatura y humedad con datos persistentes."""
    global climate_data_store
    
    now = datetime.now()
    
    # Si es la primera vez o han pasado más de 5 minutos, regenerar datos base
    if (climate_data_store["last_update"] is None or 
        now - climate_data_store["last_update"] > timedelta(minutes=5)):
        
        # Generar nuevos valores base
        climate_data_store["base_temp"] = random.uniform(20, 25)
        climate_data_store["base_humidity"] = random.uniform(40, 60)
        climate_data_store["last_update"] = now
        
        # Generar datos para los últimos 10 minutos
        data = []
        for i in range(10):
            timestamp = now - timedelta(minutes=9 - i)
            
            # Pequeñas variaciones
            temp_variation = random.uniform(-0.5, 0.5)
            humidity_variation = random.uniform(-2, 2)
            
            data.append({
                "time": timestamp.strftime("%H:%M"),
                "temperature": round(climate_data_store["base_temp"] + temp_variation + (i * 0.1), 1),
                "humidity": round(climate_data_store["base_humidity"] + humidity_variation - (i * 0.5), 1),
            })
        
        climate_data_store["data"] = data
    else:
        # Usar datos existentes pero actualizar solo el último punto
        data = climate_data_store["data"].copy()
        
        # Actualizar solo el punto más reciente con pequeña variación
        if data:
            last_point = data[-1]
            new_temp = last_point["temperature"] + random.uniform(-0.2, 0.2)
            new_humidity = last_point["humidity"] + random.uniform(-1, 1)
            
            # Mantener dentro de rangos razonables
            new_temp = max(18, min(30, new_temp))
            new_humidity = max(30, min(80, new_humidity))
            
            data[-1] = {
                "time": now.strftime("%H:%M"),
                "temperature": round(new_temp, 1),
                "humidity": round(new_humidity, 1),
            }
    
    return {"data": data}

@router.post("/reset")
async def reset_climate_data():
    """Forzar reset de los datos climáticos"""
    global climate_data_store
    climate_data_store = {
        "base_temp": None,
        "base_humidity": None,
        "last_update": None,
        "data": []
    }
    return {"message": "Datos climáticos reseteados"}