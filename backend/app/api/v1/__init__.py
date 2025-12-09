from fastapi import APIRouter
from . import auth, permissions, roles, climate  # ← Elimina 'users'
from .list_users import router as list_users_router

router = APIRouter()
router.include_router(auth.router)
router.include_router(permissions.router)
router.include_router(roles.router)
# ← Elimina la línea de users.router
router.include_router(list_users_router)
