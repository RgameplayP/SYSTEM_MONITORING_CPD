# users_router.py
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import select
from app.database import get_db
from app.models import User, Role, UserRole

router = APIRouter(prefix="/api/v1", tags=["Users Custom"])

@router.get("/users_with_roles")
def get_users_with_roles(session: Session = Depends(get_db)):
    stmt = (
        select(
            User.email, 
            User.full_name, 
            User.is_active,  # ✅ Incluir estado activo
            User.is_verified,
            User.is_superuser,
            Role.name.label("role_name")
        )
        .select_from(User)
        .join(UserRole, User.id == UserRole.user_id, isouter=True)
        .join(Role, UserRole.role_id == Role.id, isouter=True)
        .order_by(User.email)
    )
    result = session.execute(stmt)
    users = [
        {
            "email": row.email, 
            "full_name": row.full_name, 
            "is_active": row.is_active,        # ✅ Incluir en respuesta
            "is_verified": row.is_verified,    # ✅ Incluir en respuesta
            "is_superuser": row.is_superuser,  # ✅ Incluir en respuesta
            "role_name": row.role_name
        }
        for row in result.fetchall()
    ]
    return users