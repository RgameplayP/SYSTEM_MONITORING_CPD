# app/create_admin.py
from sqlalchemy.orm import Session
from sqlalchemy import select
from app.database import SessionLocal
from app.models import User
from fastapi_users.password import PasswordHelper

password_helper = PasswordHelper()

def create_admin():
    db = SessionLocal()
    try:
        # Verificar si ya existe el admin
        admin_email = "admin@gmail.com"
        result = db.execute(select(User).where(User.email == admin_email))
        existing_admin = result.scalar_one_or_none()
        
        if existing_admin:
            print("✅ Usuario admin ya existe")
            return
        
        # Crear usuario admin
        import uuid
        admin_user = User(
            id=uuid.uuid4(),
            email=admin_email,
            hashed_password=password_helper.hash("admin"),
            is_active=True,
            is_superuser=True,
            is_verified=True,
            full_name="Administrador"
        )
        
        db.add(admin_user)
        db.commit()
        print("✅ Usuario admin creado exitosamente")
        
    except Exception as e:
        print(f"❌ Error creando admin: {e}")
        db.rollback()
    finally:
        db.close()