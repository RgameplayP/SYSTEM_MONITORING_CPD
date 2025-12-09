# backend/app/api/v1/sensor_crud.py
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import text
from app.database import get_db

router = APIRouter(prefix="/sensors", tags=["Sensores"])

# 🟢 Listar sensores
@router.get("/")
def list_sensors(db: Session = Depends(get_db)):
    query = text("""
        SELECT s.sensor_id, s.name, s.tag_address, s.location, s.unit, s.active,
               st.sensor_type_id, st.code AS sensor_type_code, st.description AS sensor_type_desc,
               s.plc_id
        FROM sensor s
        LEFT JOIN sensor_type st ON s.sensor_type_id = st.sensor_type_id
        ORDER BY s.sensor_id
    """)
    result = db.execute(query)
    sensors = [dict(row) for row in result.mappings().all()]
    return sensors

# 🟢 Listar tipos de sensor
@router.get("/types")
def list_sensor_types(db: Session = Depends(get_db)):
    query = text("SELECT sensor_type_id, code, description FROM sensor_type ORDER BY sensor_type_id")
    result = db.execute(query)
    types = [dict(row) for row in result.mappings().all()]
    return types

# 🟢 Crear sensor
@router.post("/")
def create_sensor(data: dict, db: Session = Depends(get_db)):
    query = text("""
        INSERT INTO sensor (plc_id, sensor_type_id, tag_address, name, location, unit, calibration_offset, active)
        VALUES (:plc_id, :sensor_type_id, :tag_address, :name, :location, :unit, 0, true)
        RETURNING sensor_id
    """)
    result = db.execute(query, data)
    db.commit()
    return {"message": "Sensor creado correctamente", "sensor_id": result.scalar()}

# 🟡 Actualizar sensor
@router.put("/{sensor_id}")
def update_sensor(sensor_id: int, data: dict, db: Session = Depends(get_db)):
    query = text("""
        UPDATE sensor
        SET name = :name,
            tag_address = :tag_address,
            location = :location,
            unit = :unit,
            sensor_type_id = :sensor_type_id
        WHERE sensor_id = :sensor_id
    """)
    data["sensor_id"] = sensor_id
    db.execute(query, data)
    db.commit()
    return {"message": "Sensor actualizado correctamente"}

# 🔴 Eliminar sensor
@router.delete("/{sensor_id}")
def delete_sensor(sensor_id: int, db: Session = Depends(get_db)):
    query = text("DELETE FROM sensor WHERE sensor_id = :sensor_id")
    db.execute(query, {"sensor_id": sensor_id})
    db.commit()
    return {"message": "Sensor eliminado correctamente"}