# backend/app/users.py
import uuid  # ✅ Agrega esta importación
from fastapi import Depends
from fastapi_users import FastAPIUsers
from fastapi_users.authentication import AuthenticationBackend, BearerTransport, JWTStrategy
from fastapi_users.db import SQLAlchemyUserDatabase

from app.models import User
from app.database import get_db

from fastapi import APIRouter
SECRET = "SUPER_SECRET_JWT_KEY"

bearer_transport = BearerTransport(tokenUrl="auth/jwt/login")

def get_jwt_strategy() -> JWTStrategy:
    return JWTStrategy(secret=SECRET, lifetime_seconds=60 * 60 * 24)

auth_backend = AuthenticationBackend(
    name="jwt",
    transport=bearer_transport,
    get_strategy=get_jwt_strategy,
)

async def get_user_db(session=Depends(get_db)):
    yield SQLAlchemyUserDatabase(session, User)

# ✅ CORREGIDO: Cambia int por uuid.UUID
fastapi_users = FastAPIUsers[User, uuid.UUID](
    get_user_db,
    [auth_backend],
)
users_router = APIRouter()
@users_router.get("/info")
async def users_info():
    return {"message": "Users info endpoint"}

current_active_user = fastapi_users.current_user(active=True)