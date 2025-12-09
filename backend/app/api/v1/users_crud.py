# backend/app/api/v1/users_crud.py
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import select
from fastapi_users.password import PasswordHelper
from typing import List, Optional

from app.database import get_db
from app.models import User
from app.main_schemas import UserCreate, UserUpdate

# ✅ CORREGIDO: Quitar el prefix aquí porque se agrega en main.py
router = APIRouter(tags=["Users CRUD"])

password_helper = PasswordHelper()

# ============================================================
# 🧾 LISTAR USUARIOS CON ESTADO ACTIVO/INACTIVO
# ============================================================
@router.get("/users", response_model=List[dict])
def list_users(db: Session = Depends(get_db)):
    result = db.execute(select(User))
    users = result.scalars().all()
    
    user_list = []
    for u in users:
        user_data = {
            "id": str(u.id),
            "email": u.email,
            "full_name": u.full_name,
            "is_active": u.is_active,      # ✅ Campo crítico
            "is_verified": u.is_verified,
            "is_superuser": u.is_superuser,
            "roles": getattr(u, "roles", []),
        }
        user_list.append(user_data)
    
    return user_list

# ============================================================
# ➕ CREAR NUEVO USUARIO
# ============================================================
@router.post("/users", response_model=dict)
def create_user(user_data: UserCreate, db: Session = Depends(get_db)):
    # Verificar si ya existe
    existing_user = db.execute(select(User).where(User.email == user_data.email))
    if existing_user.scalars().first():
        raise HTTPException(status_code=400, detail="El usuario ya existe")

    hashed_pw = password_helper.hash(user_data.password)
    new_user = User(
        email=user_data.email,
        hashed_password=hashed_pw,
        full_name=user_data.full_name,
        is_active=True,
        is_verified=True,
        is_superuser=False,
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    return {
        "message": "Usuario creado correctamente",
        "email": new_user.email,
        "full_name": new_user.full_name,
        "is_active": new_user.is_active,
    }

# ============================================================
# ✏️ EDITAR USUARIO (email, nombre, contraseña, estado activo)
# ============================================================
@router.put("/users/{email}", response_model=dict)
def update_user(email: str, user_data: UserUpdate, db: Session = Depends(get_db)):
    result = db.execute(select(User).where(User.email == email))
    user = result.scalars().first()

    if not user:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")

    # 🟣 Si se cambia el email, verificar que no esté en uso
    if user_data.email and user_data.email != user.email:
        existing_email = db.execute(select(User).where(User.email == user_data.email))
        if existing_email.scalars().first():
            raise HTTPException(status_code=400, detail="El nuevo correo ya está en uso")
        user.email = user_data.email

    # 🟢 Actualizar nombre
    if user_data.full_name is not None:
        user.full_name = user_data.full_name

    # 🔵 Actualizar estado activo (si viene en el payload)
    if hasattr(user_data, 'is_active') and user_data.is_active is not None:
        user.is_active = user_data.is_active

    # 🟡 Actualizar contraseña
    if user_data.password:
        user.hashed_password = password_helper.hash(user_data.password)

    db.commit()
    db.refresh(user)

    return {
        "message": f"Usuario '{user.email}' actualizado correctamente",
        "email": user.email,
        "full_name": user.full_name,
        "is_active": user.is_active,
    }

# ============================================================
# 🔄 ACTIVAR/DESACTIVAR USUARIO
# ============================================================
@router.patch("/users/{email}/toggle-active", response_model=dict)
def toggle_user_active(email: str, db: Session = Depends(get_db)):
    result = db.execute(select(User).where(User.email == email))
    user = result.scalars().first()

    if not user:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")

    # Cambiar estado activo
    user.is_active = not user.is_active
    new_status = "activado" if user.is_active else "desactivado"
    
    db.commit()
    db.refresh(user)

    return {
        "message": f"Usuario '{user.email}' {new_status} correctamente",
        "email": user.email,
        "is_active": user.is_active,
    }

# ============================================================
# 🗑️ ELIMINAR USUARIO
# ============================================================
@router.delete("/users/{email}", response_model=dict)
def delete_user(email: str, db: Session = Depends(get_db)):
    result = db.execute(select(User).where(User.email == email))
    user = result.scalars().first()

    if not user:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")

    db.delete(user)
    db.commit()

    return {"message": f"Usuario '{email}' eliminado correctamente"}


# AGREGAR ESTE NUEVO ENDPOINT a users_crud.py
@router.get("/users-with-status", response_model=List[dict])
def get_users_with_status(db: Session = Depends(get_db)):
    """Endpoint específico para la gestión de usuarios con estado activo/inactivo"""
    result = db.execute(select(User))
    users = result.scalars().all()
    
    user_list = []
    for u in users:
        user_data = {
            "id": str(u.id),
            "email": u.email,
            "full_name": u.full_name,
            "is_active": u.is_active,      # ✅ Campo crítico
            "is_verified": u.is_verified,
            "is_superuser": u.is_superuser,
            "roles": getattr(u, "roles", []),
        }
        user_list.append(user_data)
    
    return user_list