# database.py
import os
import time
from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker
from fastapi_users.db import SQLAlchemyUserDatabase

from app.db_base import Base
from app.models import User

DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "postgresql+psycopg2://aldrin:aldrin@postgres_db:5432/sistema_db"
)

# Motor síncrono (NO async)
engine = create_engine(
    DATABASE_URL,
    echo=True,
    pool_pre_ping=True,
)

# Sesión síncrona (NO async)
SessionLocal = sessionmaker(
    bind=engine,
    autocommit=False,
    autoflush=False,
    expire_on_commit=False,
)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def get_user_db():
    db = SessionLocal()
    try:
        yield SQLAlchemyUserDatabase(db, User)
    finally:
        db.close()

def wait_for_db():
    """Reintenta conexión hasta que PostgreSQL esté disponible."""
    for attempt in range(10):
        try:
            with engine.connect() as conn:
                conn.execute(text("SELECT 1"))
            print("✅ Base de datos lista")
            return
        except Exception as e:
            print(f"Intento {attempt + 1}/10: {e}")
            time.sleep(3)
    raise Exception("❌ No se pudo conectar a la base de datos")

def init_db():
    """Inicializa la BD y crea las tablas."""
    wait_for_db()
    Base.metadata.create_all(bind=engine)
    print("✅ Tablas creadas correctamente")

# Función de compatibilidad
def get_async_session():
    """Función de compatibilidad para imports existentes"""
    return get_db()