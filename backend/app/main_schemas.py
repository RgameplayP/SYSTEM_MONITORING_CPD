# backend/app/main_schemas.py
import uuid
from typing import List, Optional
from pydantic import BaseModel
from fastapi_users import schemas

# =====================================
# USUARIO
# =====================================
class UserRead(schemas.BaseUser[uuid.UUID]):
    full_name: Optional[str] = None
    roles: Optional[List[str]] = []

class UserCreate(schemas.BaseUserCreate):
    full_name: Optional[str] = None
    password: str

class UserUpdate(schemas.BaseUserUpdate):
    full_name: Optional[str] = None
    email: Optional[str] = None
    password: Optional[str] = None
    is_active: Optional[bool] = None  # ✅ Agregar campo is_active

# =====================================
# PERMISOS
# =====================================
class PermissionBase(BaseModel):
    name: str
    description: Optional[str] = None

class PermissionCreate(PermissionBase):
    pass

class PermissionRead(PermissionBase):
    id: uuid.UUID

    class Config:
        from_attributes = True

# =====================================
# ROLES
# =====================================
class RoleBase(BaseModel):
    name: str
    description: Optional[str] = None

class RoleCreate(RoleBase):
    pass

class RoleRead(RoleBase):
    id: uuid.UUID
    permissions: Optional[List[PermissionRead]] = []

    class Config:
        from_attributes = True
        