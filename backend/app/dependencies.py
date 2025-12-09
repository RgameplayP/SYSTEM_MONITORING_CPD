# backend/app/dependencies.py
from app.database import SessionLocal
from app.models import User
from fastapi_users.db import SQLAlchemyUserDatabase

# ✅ Convertido a síncrono
def get_user_db():
    db = SessionLocal()
    try:
        yield SQLAlchemyUserDatabase(db, User)
    finally:
        db.close()