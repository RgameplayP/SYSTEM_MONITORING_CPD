# backend/app/api/v1/report_history.py
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from uuid import UUID

from app.database import get_db
from app.models import ReportHistory, User
from app.schemas.reports import ReportHistoryResponse, ReportHistoryCreate
from app.users import current_active_user

router = APIRouter()

@router.get("/reports/history", response_model=List[ReportHistoryResponse])
async def get_recent_reports(
    current_user: User = Depends(current_active_user),
    db: Session = Depends(get_db),
    limit: int = 10
):
    """Obtener los reportes recientes del usuario actual"""
    try:
        reports = db.query(ReportHistory).filter(
            ReportHistory.user_id == current_user.id
        ).order_by(
            ReportHistory.generated_at.desc()
        ).limit(limit).all()
        
        return reports
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error al obtener reportes: {str(e)}")

@router.post("/reports/history", response_model=ReportHistoryResponse)
async def save_report_history(
    report_data: ReportHistoryCreate,
    current_user: User = Depends(current_active_user),
    db: Session = Depends(get_db)
):
    """Guardar un reporte en el historial"""
    try:
        report = ReportHistory(
            user_id=current_user.id,
            report_type=report_data.report_type,
            report_name=report_data.report_name,
            icon=report_data.icon,
            filename=report_data.filename
        )
        
        db.add(report)
        db.commit()
        db.refresh(report)
        
        return report
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Error al guardar reporte: {str(e)}")

@router.get("/reports/history/all", response_model=List[ReportHistoryResponse])
async def get_all_recent_reports(
    current_user: User = Depends(current_active_user),
    db: Session = Depends(get_db),
    limit: int = 20
):
    """Obtener todos los reportes recientes (para admin)"""
    try:
        # Verificar si el usuario es admin
        from app.models import Role, UserRole
        is_admin = any(role.name == "admin" for role in current_user.roles)
        
        if not is_admin:
            raise HTTPException(status_code=403, detail="No tienes permisos para ver todos los reportes")
        
        reports = db.query(ReportHistory).order_by(
            ReportHistory.generated_at.desc()
        ).limit(limit).all()
        
        return reports
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error al obtener reportes: {str(e)}")