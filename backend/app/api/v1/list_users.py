from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import select

from app.database import get_db
from app.models import User, Role, UserRole

router = APIRouter()

@router.get("/users", tags=["Users"])
def list_users(db: Session = Depends(get_db)):
    """
    Devuelve una lista de usuarios con su email, nombre completo y rol.
    """
    stmt = (
        select(User.email, User.full_name, Role.name)
        .join(UserRole, User.id == UserRole.user_id, isouter=True)
        .join(Role, Role.id == UserRole.role_id, isouter=True)
        .order_by(User.email)
    )

    result = db.execute(stmt)
    users = result.fetchall()

    return [
        {
            "email": u[0],
            "full_name": u[1],
            "role_name": u[2],
        }
        for u in users
    ]