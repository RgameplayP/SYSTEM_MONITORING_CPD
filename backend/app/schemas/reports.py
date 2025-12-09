# app/schemas/reports.py
from pydantic import BaseModel
from datetime import datetime
from typing import Optional
from uuid import UUID

class ReportHistoryBase(BaseModel):
    report_type: str
    report_name: str
    icon: str
    filename: str

class ReportHistoryCreate(ReportHistoryBase):
    pass

class ReportHistoryResponse(ReportHistoryBase):
    id: UUID
    user_id: UUID
    generated_at: datetime
    
    class Config:
        from_attributes = True