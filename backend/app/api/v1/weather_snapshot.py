from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import WeatherSnapshot
from datetime import datetime
import pytz

router = APIRouter(prefix="/weather", tags=["Weather"])

@router.post("/snapshot")
def save_weather_snapshot(weather_data: dict, db: Session = Depends(get_db)):
    """
    Guarda una instantánea del clima actual desde el frontend
    """
    # Obtener hora local Bolivia
    tz = pytz.timezone('America/La_Paz')
    now_local = datetime.now(tz)
    
    # Extraer datos del frontend (asumiendo este formato)
    snapshot = WeatherSnapshot(
        temperature=weather_data.get("temperature", 0),
        humidity=weather_data.get("humidity", 0),
        wind_speed=weather_data.get("wind_speed", 0),
        condition=weather_data.get("condition", "Despejado"),
        location=weather_data.get("location", "La Paz, Bolivia"),
        feels_like=weather_data.get("feels_like", 0),
        created_at=now_local
    )
    
    db.add(snapshot)
    db.commit()
    db.refresh(snapshot)
    
    return {"message": "Datos climáticos guardados", "id": snapshot.id}

@router.get("/latest")
def get_latest_weather(db: Session = Depends(get_db)):
    """
    Obtiene la última instantánea del clima guardada
    """
    from sqlalchemy import desc
    
    latest = db.query(WeatherSnapshot).order_by(desc(WeatherSnapshot.created_at)).first()
    
    if latest:
        return {
            "temperature": float(latest.temperature),
            "humidity": latest.humidity,
            "wind_speed": float(latest.wind_speed),
            "condition": latest.condition,
            "location": latest.location,
            "feels_like": float(latest.feels_like),
            "created_at": latest.created_at.isoformat() if latest.created_at else None
        }
    return None