# app/api/register_with_token.py
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
import uuid
from fastapi_users.password import PasswordHelper

from app.database import get_db
from app.models import Token, User
from app.main_schemas import UserCreate
from app.users import get_jwt_strategy

router = APIRouter(prefix="/auth", tags=["Auth"])  # ⚠️ CAMBIADO de "/custom-auth" a "/auth"
password_helper = PasswordHelper()

@router.post("/register-with-token", response_model=dict)
async def register_with_token(
    user_data: UserCreate,
    db: Session = Depends(get_db),
):
    try:
        print(f"🔧 Intentando registrar usuario: {user_data.email}")
        
        # Verificar si el usuario ya existe
        from sqlalchemy import select
        existing_user = db.execute(select(User).where(User.email == user_data.email))
        if existing_user.scalars().first():
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="REGISTER_USER_ALREADY_EXISTS",
            )
        
        # Crear el usuario
        user_id = uuid.uuid4()
        hashed_password = password_helper.hash(user_data.password)
        
        new_user = User(
            id=user_id,
            email=user_data.email,
            hashed_password=hashed_password,
            is_active=getattr(user_data, 'is_active', True),
            is_superuser=getattr(user_data, 'is_superuser', False),
            is_verified=getattr(user_data, 'is_verified', False),
            full_name=getattr(user_data, 'full_name', '')
        )
        
        db.add(new_user)
        db.commit()
        db.refresh(new_user)
        
        print(f"✅ Usuario creado exitosamente: {new_user.email}")

        # Generar token
        strategy = get_jwt_strategy()
        token = await strategy.write_token(new_user)
        print(f"✅ Token generado para usuario: {new_user.email}")

        # Guardar token en la DB
        new_token = Token(
            name="default",
            email=new_user.email,
            token_key=token
        )
        db.add(new_token)
        db.commit()
        db.refresh(new_token)

        return {
            "user": {
                "id": str(new_user.id),
                "email": new_user.email,
                "full_name": new_user.full_name,
                "roles": getattr(new_user, "roles", []),
            },
            "access_token": token,
            "token_type": "bearer",
        }
        
    except HTTPException:
        raise
    except Exception as e:
        print(f"❌ Error durante el registro: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error durante el registro: {str(e)}"
        )