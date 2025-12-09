# backend/app/main.py
from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from app.database import SessionLocal, init_db
from app.users import fastapi_users, auth_backend, current_active_user
from app.main_schemas import UserRead, UserCreate, UserUpdate

# Routers API - CORREGIDO: eliminar importaciones duplicadas
from app.api.register_with_token import router as register_with_token_router
from app.api.v1.plc_crud import router as plc_router
from app.api.v1.sensor_crud import router as sensor_router
from app.api.v1.motor_crud import router as motor_router
from app.api.v1.list_users import router as list_users_router
from app.api.v1 import sensors_data
from app.api.v1.reports import router as reports_router
from app.api.v1.climate import router as climate_router
from app.api.v1.logs import router as logs_router
from app.api.v1.report_history import router as report_history_router

# ✅ IMPORTACIONES CORREGIDAS - Solo estas dos
from app.api.v1.users_crud import router as users_crud_router
from app.api.v1.users_router import router as users_router_router

app = FastAPI(title="Sistema de Monitoreo y Gestión de Climatización para el CPD - DATA CENTER ADMINISTRATIVO U.A.T.F.")

# ----------------------- CORS -------------------------
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# -------------------- DB SESSION ----------------------
def get_session() -> Session:
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# ----------------- STARTUP EVENT ----------------------
@app.on_event("startup")
def on_startup():
    init_db()

    from app.create_admin import create_admin
    create_admin()

    from app.create_initial_data import create_sensor_types, create_system_logs_table, create_report_history_table
    create_sensor_types()
    create_system_logs_table()
    create_report_history_table()
    
    print("✅ Todas las tablas inicializadas correctamente")

# ------------------- ROUTES AUTH ----------------------
app.include_router(
    fastapi_users.get_auth_router(auth_backend),
    prefix="/auth/jwt",
    tags=["Auth"],
)
app.include_router(
    fastapi_users.get_register_router(UserRead, UserCreate),
    prefix="/auth",
    tags=["Auth"],
)
app.include_router(
    fastapi_users.get_users_router(UserRead, UserUpdate),
    prefix="/users",
    tags=["Users"],
)

# ------------------- ROUTES API -----------------------
api_v1_prefix = "/api/v1"

# ✅ ROUTERS CORREGIDOS - Eliminar duplicados
app.include_router(register_with_token_router, prefix=api_v1_prefix)
app.include_router(plc_router, prefix=api_v1_prefix)
app.include_router(sensor_router, prefix=api_v1_prefix)
app.include_router(motor_router, prefix=api_v1_prefix)
app.include_router(list_users_router, prefix=api_v1_prefix)
app.include_router(sensors_data.router, prefix=api_v1_prefix)
app.include_router(reports_router, prefix=api_v1_prefix)
app.include_router(climate_router, prefix=api_v1_prefix)
app.include_router(logs_router, prefix=api_v1_prefix, tags=["Logs"])
app.include_router(report_history_router, prefix=api_v1_prefix)

# ✅ USUARIOS - Solo estos dos routers para usuarios
app.include_router(users_crud_router, prefix=api_v1_prefix)
app.include_router(users_router_router, prefix=api_v1_prefix)

# ✅ COMPATIBILIDAD (opcional, puedes eliminar si no los necesitas)
app.include_router(reports_router, prefix="/reports", tags=["Reports"])
app.include_router(climate_router, prefix="/climate", tags=["Climate"])

# ------------------- PROFILE ROUTE --------------------
@app.get("/profile")
async def profile(
    user=Depends(current_active_user),
    session: Session = Depends(get_session)
):
    from sqlalchemy import select
    from app.models import Role, UserRole
    try:
        stmt = (
            select(Role.name)
            .join(UserRole, Role.id == UserRole.role_id)
            .where(UserRole.user_id == user.id)
        )
        roles = [r[0] for r in session.execute(stmt).fetchall()]

        return {
            "id": str(user.id),
            "email": user.email,
            "full_name": getattr(user, "full_name", None),
            "roles": roles,
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error al obtener perfil: {str(e)}")

# -------------------- ROOT ROUTE ----------------------
@app.get("/")
def root():
    return {"message": "API en línea y base de datos conectada"}

# -------------------- RUN WITH 0.0.0.0 -----------------
if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "app.main:app",
        host="0.0.0.0",
        port=8000,
        reload=True
    )