# app/api/v1/motor_crud.py
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import select
from app.database import get_db
from datetime import datetime
from app.models import Motor, PLC

router = APIRouter(prefix="/motors", tags=["Motores"])

# 🟢 Listar todos los motores
@router.get("/")
def list_motors(db: Session = Depends(get_db)):
    result = db.execute(
        select(Motor).join(PLC, isouter=True)
    )
    motors = result.scalars().all()
    return [
        {
            "motor_id": m.motor_id,
            "name": m.name,
            "coil_address": m.coil_address,
            "location": m.location,
            "description": m.description,
            "plc_id": m.plc_id,
        }
        for m in motors
    ]


# 🟢 Crear nuevo motor
@router.post("/")
def create_motor(data: dict, db: Session = Depends(get_db)):
    new_motor = Motor(
        name=data.get("name"),
        coil_address=data.get("coil_address"),
        location=data.get("location"),
        description=data.get("description"),
        plc_id=data.get("plc_id"),
        created_at=datetime.utcnow(),
    )
    db.add(new_motor)
    db.commit()
    db.refresh(new_motor)
    return {"message": "✅ Motor creado correctamente", "motor": new_motor.motor_id}


# 🟡 Editar motor existente
@router.put("/{motor_id}")
def update_motor(motor_id: int, data: dict, db: Session = Depends(get_db)):
    result = db.execute(select(Motor).where(Motor.motor_id == motor_id))
    motor = result.scalars().first()
    if not motor:
        raise HTTPException(status_code=404, detail="Motor no encontrado")

    motor.name = data.get("name", motor.name)
    motor.coil_address = data.get("coil_address", motor.coil_address)
    motor.location = data.get("location", motor.location)
    motor.description = data.get("description", motor.description)
    motor.plc_id = data.get("plc_id", motor.plc_id)

    db.add(motor)
    db.commit()
    db.refresh(motor)
    return {"message": "✅ Motor actualizado correctamente"}


# 🔴 Eliminar motor
@router.delete("/{motor_id}")
def delete_motor(motor_id: int, db: Session = Depends(get_db)):
    result = db.execute(select(Motor).where(Motor.motor_id == motor_id))
    motor = result.scalars().first()
    if not motor:
        raise HTTPException(status_code=404, detail="Motor no encontrado")

    db.delete(motor)
    db.commit()
    return {"message": f"🗑️ Motor '{motor.name}' eliminado correctamente"}