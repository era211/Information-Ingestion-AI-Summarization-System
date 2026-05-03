from sqlalchemy.orm import Session
from typing import List, Optional
from ..models.summary import Summary
from ..schemas.summary import SummaryCreate, SummaryUpdate
from datetime import date


class SummaryRepository:
    def __init__(self, db: Session):
        self.db = db
    
    def get_by_id(self, summary_id: int) -> Optional[Summary]:
        return self.db.query(Summary).filter(Summary.id == summary_id).first()
    
    def get_all(self, skip: int = 0, limit: int = 100) -> List[Summary]:
        return self.db.query(Summary).order_by(Summary.created_at.desc()).offset(skip).limit(limit).all()
    
    def get_by_type(self, summary_type: str, skip: int = 0, limit: int = 100) -> List[Summary]:
        return self.db.query(Summary).filter(
            Summary.summary_type == summary_type
        ).order_by(Summary.created_at.desc()).offset(skip).limit(limit).all()
    
    def get_by_cluster_id(self, cluster_id: int, skip: int = 0, limit: int = 100) -> List[Summary]:
        return self.db.query(Summary).filter(
            Summary.cluster_id == cluster_id
        ).order_by(Summary.created_at.desc()).offset(skip).limit(limit).all()
    
    def get_by_date_range(self, start_date: date, end_date: date) -> List[Summary]:
        return self.db.query(Summary).filter(
            Summary.start_date >= start_date,
            Summary.end_date <= end_date
        ).order_by(Summary.created_at.desc()).all()
    
    def create(self, summary_data: SummaryCreate) -> Summary:
        summary = Summary(**summary_data.model_dump())
        self.db.add(summary)
        self.db.commit()
        self.db.refresh(summary)
        return summary
    
    def update(self, summary: Summary, summary_data: SummaryUpdate) -> Summary:
        update_data = summary_data.model_dump(exclude_unset=True)
        for key, value in update_data.items():
            setattr(summary, key, value)
        self.db.commit()
        self.db.refresh(summary)
        return summary
    
    def delete(self, summary: Summary) -> None:
        self.db.delete(summary)
        self.db.commit()
