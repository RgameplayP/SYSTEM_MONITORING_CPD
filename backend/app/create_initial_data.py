# backend/app/create_initial_data.py
from sqlalchemy import text
from app.database import SessionLocal, engine
from app.models import SensorType, SystemLog, ReportHistory

def create_sensor_types():
    """
    Crear tipos de sensor iniciales si no existen
    """
    with SessionLocal() as session:
        try:
            # ✅ Usar text() para la consulta raw
            existing = session.execute(text("SELECT COUNT(*) FROM sensor_type"))
            count = existing.scalar() or 0

            if count == 0:
                types = [
                    SensorType(code="TEMP", description="Sensor de Temperatura"),
                    SensorType(code="HUM", description="Sensor de Humedad"),
                    SensorType(code="HYBRID", description="Sensor de Temperatura y Humedad"),
                ]
                session.add_all(types)
                session.commit()
                print("✅ Tipos de sensor inicializados")
            else:
                print("⚠️ Tipos de sensor ya existen")
        except Exception as e:
            print(f"❌ Error creando tipos de sensor: {e}")
            session.rollback()

def create_system_logs_table():
    """
    Crear la tabla de logs del sistema si no existe
    """
    try:
        # Esto creará la tabla si no existe
        SystemLog.__table__.create(bind=engine, checkfirst=True)
        print("✅ Tabla 'system_logs' creada/verificada")
    except Exception as e:
        print(f"❌ Error creando tabla system_logs: {e}")

def create_report_history_table():
    """
    Crear la tabla de historial de reportes si no existe
    """
    try:
        # Crear la tabla si no existe
        ReportHistory.__table__.create(bind=engine, checkfirst=True)
        print("✅ Tabla 'report_history' creada/verificada")
    except Exception as e:
        print(f"❌ Error creando tabla report_history: {e}")