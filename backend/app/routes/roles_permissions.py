# backend/app/routes/roles_permissions.py

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from app.database import get_db
from app import models, schemas
import uuid

router = APIRouter(prefix="/api", tags=["Roles y Permisos"])

# =========================================================
# ====================== ROLES =============================
# =========================================================

@router.post("/roles/", response_model=schemas.RoleRead)
async def create_role(role: schemas.RoleCreate, db: AsyncSession = Depends(get_db)):
    new_role = models.Role(id=str(uuid.uuid4()), name=role.name, description=role.description)
    db.add(new_role)
    await db.commit()
    await db.refresh(new_role)
    return new_role


@router.get("/roles/", response_model=list[schemas.RoleRead])
async def get_roles(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(models.Role))
    return result.scalars().all()


@router.put("/roles/{role_id}", response_model=schemas.RoleRead)
async def update_role(role_id: str, role: schemas.RoleCreate, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(models.Role).where(models.Role.id == role_id))
    existing_role = result.scalars().first()

    if not existing_role:
        raise HTTPException(status_code=404, detail="Rol no encontrado")

    existing_role.name = role.name
    existing_role.description = role.description
    await db.commit()
    await db.refresh(existing_role)
    return existing_role


@router.delete("/roles/{role_id}")
async def delete_role(role_id: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(models.Role).where(models.Role.id == role_id))
    existing_role = result.scalars().first()

    if not existing_role:
        raise HTTPException(status_code=404, detail="Rol no encontrado")

    await db.delete(existing_role)
    await db.commit()
    return {"message": "Rol eliminado correctamente"}


# =========================================================
# ==================== PERMISOS ============================
# =========================================================

@router.post("/permissions/", response_model=schemas.PermissionRead)
async def create_permission(permission: schemas.PermissionCreate, db: AsyncSession = Depends(get_db)):
    new_permission = models.Permission(id=str(uuid.uuid4()), name=permission.name, description=permission.description)
    db.add(new_permission)
    await db.commit()
    await db.refresh(new_permission)
    return new_permission


@router.get("/permissions/", response_model=list[schemas.PermissionRead])
async def get_permissions(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(models.Permission))
    return result.scalars().all()


@router.put("/permissions/{permission_id}", response_model=schemas.PermissionRead)
async def update_permission(permission_id: str, permission: schemas.PermissionCreate, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(models.Permission).where(models.Permission.id == permission_id))
    existing_permission = result.scalars().first()

    if not existing_permission:
        raise HTTPException(status_code=404, detail="Permiso no encontrado")

    existing_permission.name = permission.name
    existing_permission.description = permission.description
    await db.commit()
    await db.refresh(existing_permission)
    return existing_permission


@router.delete("/permissions/{permission_id}")
async def delete_permission(permission_id: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(models.Permission).where(models.Permission.id == permission_id))
    existing_permission = result.scalars().first()

    if not existing_permission:
        raise HTTPException(status_code=404, detail="Permiso no encontrado")

    await db.delete(existing_permission)
    await db.commit()
    return {"message": "Permiso eliminado correctamente"}


# =========================================================
# =========== ASIGNAR ROLES A USUARIOS ====================
# =========================================================

@router.post("/users/{user_id}/roles")
async def assign_role_to_user(
    user_id: str,
    role_id: str = Query(..., description="ID del rol a asignar"),
    db: AsyncSession = Depends(get_db)
):
    # Verificar existencia de usuario y rol
    user_result = await db.execute(select(models.User).where(models.User.id == user_id))
    user = user_result.scalars().first()
    if not user:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")

    role_result = await db.execute(select(models.Role).where(models.Role.id == role_id))
    role = role_result.scalars().first()
    if not role:
        raise HTTPException(status_code=404, detail="Rol no encontrado")

    # Verificar si ya tiene ese rol
    existing = await db.execute(
        select(models.UserRole).where(models.UserRole.user_id == user_id, models.UserRole.role_id == role_id)
    )
    if existing.scalars().first():
        raise HTTPException(status_code=400, detail="El usuario ya tiene este rol asignado")

    # Crear asignación
    user_role = models.UserRole(id=str(uuid.uuid4()), user_id=user_id, role_id=role_id)
    db.add(user_role)
    await db.commit()
    return {"message": f"Rol '{role.name}' asignado al usuario correctamente"}


@router.get("/users/{user_id}/roles")
async def get_user_roles(user_id: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(models.Role)
        .join(models.UserRole)
        .where(models.UserRole.user_id == user_id)
    )
    roles = result.scalars().all()
    return roles
