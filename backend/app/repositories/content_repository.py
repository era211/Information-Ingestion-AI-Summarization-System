from sqlalchemy.orm import Session
from typing import List, Optional
from ..models.content import Content
from ..schemas.content import ContentCreate, ContentUpdate
from datetime import datetime


class ContentRepository:
    def __init__(self, db: Session):
        self.db = db
    
    def get_by_id(self, content_id: int) -> Optional[Content]:
        return self.db.query(Content).filter(Content.id == content_id).first()
    
    def get_all(self, skip: int = 0, limit: int = 100) -> List[Content]:
        return self.db.query(Content).order_by(Content.created_at.desc()).offset(skip).limit(limit).all()
    
    def get_by_date_range(self, start_date: datetime, end_date: datetime) -> List[Content]:
        return self.db.query(Content).filter(
            Content.created_at >= start_date,
            Content.created_at <= end_date
        ).order_by(Content.created_at.desc()).all()
    
    def create(self, content_data: ContentCreate) -> Content:
        content = Content(**content_data.model_dump())
        self.db.add(content)
        self.db.commit()
        self.db.refresh(content)
        return content
    
    def update(self, content: Content, content_data: ContentUpdate) -> Content:
        update_data = content_data.model_dump(exclude_unset=True)
        for key, value in update_data.items():
            setattr(content, key, value)
        self.db.commit()
        self.db.refresh(content)
        return content
    
    def delete(self, content: Content) -> None:
        self.db.delete(content)
        self.db.commit()
    
    def get_without_summary(self) -> List[Content]:
        return self.db.query(Content).filter(Content.summary.is_(None)).all()
