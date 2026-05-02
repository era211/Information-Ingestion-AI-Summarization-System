from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import date
from ..database import get_db
from ..schemas.summary import (
    SummaryCreate,
    SummaryUpdate,
    SummaryResponse,
    PeriodicSummaryRequest
)
from ..models.summary import SummaryType
from ..services.summary_service import SummaryService
from ..services.periodic_summary_service import PeriodicSummaryService

router = APIRouter(prefix="/api/summaries", tags=["summaries"])


@router.get("/", response_model=List[SummaryResponse])
def get_summaries(
    skip: int = 0, 
    limit: int = 100, 
    summary_type: Optional[str] = None,
    db: Session = Depends(get_db)
):
    service = SummaryService(db)
    if summary_type:
        return service.get_summaries_by_type(summary_type, skip, limit)
    return service.get_all_summaries(skip, limit)


@router.get("/{summary_id}", response_model=SummaryResponse)
def get_summary(summary_id: int, db: Session = Depends(get_db)):
    service = SummaryService(db)
    summary = service.get_summary_by_id(summary_id)
    if not summary:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Summary not found"
        )
    return summary


@router.post("/", response_model=SummaryResponse, status_code=status.HTTP_201_CREATED)
def create_summary(summary_data: SummaryCreate, db: Session = Depends(get_db)):
    service = SummaryService(db)
    return service.create_summary(summary_data)


@router.put("/{summary_id}", response_model=SummaryResponse)
def update_summary(
    summary_id: int, 
    summary_data: SummaryUpdate, 
    db: Session = Depends(get_db)
):
    service = SummaryService(db)
    summary = service.update_summary(summary_id, summary_data)
    if not summary:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Summary not found"
        )
    return summary


@router.delete("/{summary_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_summary(summary_id: int, db: Session = Depends(get_db)):
    service = SummaryService(db)
    success = service.delete_summary(summary_id)
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Summary not found"
        )


@router.post("/generate-periodic", response_model=SummaryResponse, status_code=status.HTTP_201_CREATED)
def generate_periodic_summary(
    request: PeriodicSummaryRequest,
    db: Session = Depends(get_db)
):
    service = PeriodicSummaryService(db)
    
    if request.summary_type == SummaryType.WEEKLY:
        summary = service.generate_weekly_summary(
            start_date=request.start_date,
            end_date=request.end_date,
            cluster_id=request.cluster_id
        )
    elif request.summary_type == SummaryType.MONTHLY:
        if request.start_date:
            year = request.start_date.year
            month = request.start_date.month
        else:
            year = None
            month = None
        summary = service.generate_monthly_summary(
            year=year,
            month=month,
            cluster_id=request.cluster_id
        )
    else:
        if not request.start_date or not request.end_date:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="start_date and end_date are required for custom summary"
            )
        summary = service.generate_custom_summary(
            start_date=request.start_date,
            end_date=request.end_date,
            summary_type=request.summary_type,
            cluster_id=request.cluster_id
        )
    
    if not summary:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No contents found for the specified period"
        )
    
    return summary
