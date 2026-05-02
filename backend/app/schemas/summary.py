from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime, date
from ..models.summary import SummaryType


class SummaryBase(BaseModel):
    title: str = Field(..., max_length=500)
    content: str
    summary_type: SummaryType
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    cluster_id: Optional[int] = None


class SummaryCreate(SummaryBase):
    pass


class SummaryUpdate(BaseModel):
    title: Optional[str] = Field(None, max_length=500)
    content: Optional[str] = None


class SummaryResponse(SummaryBase):
    id: int
    created_at: datetime
    updated_at: Optional[datetime] = None
    
    class Config:
        from_attributes = True


class PeriodicSummaryRequest(BaseModel):
    summary_type: SummaryType = SummaryType.WEEKLY
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    cluster_id: Optional[int] = None
