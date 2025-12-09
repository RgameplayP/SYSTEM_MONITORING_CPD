# app/custom_user_db.py
import uuid
from typing import Optional, Dict, Any
from fastapi import Depends
from fastapi_users import BaseUserManager, UUIDIDMixin
from fastapi_users.models import UP
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import User
from app.database import get_db

SECRET = "SUPER_SECRET_JWT_KEY"

class CustomUserDatabase:
    def __init__(self, session: Session, user_table):
        self.session = session
        self.user_table = user_table
    
    async def get_by_email(self, email: str) -> Optional[UP]:
        try:
            statement = select(self.user_table).where(self.user_table.email == email)
            result = self.session.execute(statement)
            return result.scalar_one_or_none()
        except Exception as e:
            print(f"❌ Error en get_by_email: {e}")
            return None
    
    async def get_by_id(self, id: uuid.UUID) -> Optional[UP]:
        try:
            statement = select(self.user_table).where(self.user_table.id == id)
            result = self.session.execute(statement)
            return result.scalar_one_or_none()
        except Exception as e:
            print(f"❌ Error en get_by_id: {e}")
            return None
    
    # ⚠️ AGREGAR ESTE MÉTODO QUE FALTABA
    async def get(self, id: uuid.UUID) -> Optional[UP]:
        """Método get requerido por FastAPI Users"""
        return await self.get_by_id(id)
    
    async def create(self, user_create: Dict[str, Any]) -> UP:
        try:
            user_id = user_create.get('id', uuid.uuid4())
            
            user = User(
                id=user_id,
                email=user_create.get('email', ''),
                hashed_password=user_create.get('hashed_password', ''),
                is_active=user_create.get('is_active', True),
                is_superuser=user_create.get('is_superuser', False),
                is_verified=user_create.get('is_verified', False),
                full_name=user_create.get('full_name', '')
            )
            
            self.session.add(user)
            self.session.commit()
            self.session.refresh(user)
            print(f"✅ Usuario creado: {user.email}")
            return user
        except Exception as e:
            print(f"❌ Error en create: {e}")
            self.session.rollback()
            raise
    
    async def update(self, user: UP, update_dict: Dict[str, Any]) -> UP:
        try:
            for field, value in update_dict.items():
                setattr(user, field, value)
            self.session.commit()
            self.session.refresh(user)
            return user
        except Exception as e:
            print(f"❌ Error en update: {e}")
            self.session.rollback()
            raise
    
    async def delete(self, user: UP) -> None:
        try:
            self.session.delete(user)
            self.session.commit()
        except Exception as e:
            print(f"❌ Error en delete: {e}")
            self.session.rollback()
            raise

def get_user_db():
    db = next(get_db())
    yield CustomUserDatabase(db, User)

class CustomUserManager(UUIDIDMixin, BaseUserManager[User, uuid.UUID]):
    reset_password_token_secret = SECRET
    verification_token_secret = SECRET

    async def authenticate(self, credentials):
        print(f"🔍 Autenticando: {getattr(credentials, 'username', 'No username')}")
        
        email = getattr(credentials, 'username', None)
        
        if not email:
            print("❌ No se proporcionó email")
            return None
            
        user = await self.user_db.get_by_email(email)
        if user is None:
            print(f"❌ Usuario no encontrado: {email}")
            return None
            
        print(f"✅ Usuario encontrado: {user.email}")
        
        verified, updated_password_hash = self.password_helper.verify_and_update(
            credentials.password, user.hashed_password
        )
        
        if not verified:
            print("❌ Contraseña incorrecta")
            return None
            
        print("✅ Autenticación exitosa")
        return user

async def get_user_manager(user_db=Depends(get_user_db)):
    yield CustomUserManager(user_db)