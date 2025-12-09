# backend/app/auth_dependencies.py
from fastapi import Depends, HTTPException, status
from typing import List
from app.users import current_active_user

def RoleChecker(allowed_roles: List[str]):
    async def checker(user=Depends(current_active_user)):
        roles = getattr(user, 'roles', []) or []
        if any(r in roles for r in allowed_roles):
            return True
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="No tienes permiso")
    return checker
