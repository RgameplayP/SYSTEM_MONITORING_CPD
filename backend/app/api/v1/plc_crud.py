# backend/app/api/v1/plc_crud.py
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import select
from datetime import datetime

from app.database import get_db
from app.models import PLC

router = APIRouter(prefix="/plcs", tags=["PLCs"])

# ============================================================
# 🟢 LISTAR TODOS LOS PLCs
# ============================================================
@router.get("/")
def list_plcs(db: Session = Depends(get_db)):
    result = db.execute(select(PLC))
    plcs = result.unique().scalars().all()

    return [
        {
            "plc_id": p.plc_id,
            "name": p.name,
            "ip_address": p.ip_address,
            "protocol": p.protocol,
            "location": p.location,
        }
        for p in plcs
    ]


# ============================================================
# 🟢 CREAR NUEVO PLC
# ============================================================
@router.post("/")
def create_plc(data: dict, db: Session = Depends(get_db)):
    new_plc = PLC(
        name=data.get("name"),
        ip_address=data.get("ip_address"),
        protocol=data.get("protocol"),
        location=data.get("location", "DATA CENTER"),
        extra_metadata={},
        created_at=datetime.utcnow(),
    )

    db.add(new_plc)
    db.commit()
    db.refresh(new_plc)

    return {
        "message": "PLC creado correctamente",
        "plc": {
            "id": new_plc.plc_id,
            "name": new_plc.name,
            "ip_address": new_plc.ip_address,
            "protocol": new_plc.protocol,
            "location": new_plc.location,
        },
    }


# ============================================================
# 🟡 EDITAR PLC EXISTENTE
# ============================================================
@router.put("/{plc_id}")
def update_plc(plc_id: int, data: dict, db: Session = Depends(get_db)):
    result = db.execute(select(PLC).where(PLC.plc_id == plc_id))
    plc = result.scalars().first()

    if not plc:
        raise HTTPException(status_code=404, detail="PLC no encontrado")

    plc.name = data.get("name", plc.name)
    plc.ip_address = data.get("ip_address", plc.ip_address)
    plc.protocol = data.get("protocol", plc.protocol)
    plc.location = data.get("location", plc.location)

    db.add(plc)
    db.commit()
    db.refresh(plc)

    return {"message": "PLC actualizado correctamente"}


# ============================================================
# 🔴 ELIMINAR PLC
# ============================================================
@router.delete("/{plc_id}")
def delete_plc(plc_id: int, db: Session = Depends(get_db)):
    result = db.execute(select(PLC).where(PLC.plc_id == plc_id))
    plc = result.scalars().first()

    if not plc:
        raise HTTPException(status_code=404, detail="PLC no encontrado")

    db.delete(plc)
    db.commit()

    return {"message": f"PLC '{plc.name}' eliminado correctamente"}