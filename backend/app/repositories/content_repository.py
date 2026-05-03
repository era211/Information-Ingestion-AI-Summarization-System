from sqlalchemy.orm import Session
from sqlalchemy import func, or_, and_
from typing import List, Optional, Dict, Any
from ..models.content import Content, Priority, SourceType
from ..models.content_tag_relation import ContentTagRelation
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
        content_dict = content_data.model_dump(exclude={'tag_ids'})
        content = Content(**content_dict)
        self.db.add(content)
        self.db.flush()
        
        if content_data.tag_ids:
            for tag_id in content_data.tag_ids:
                relation = ContentTagRelation(content_id=content.id, tag_id=tag_id)
                self.db.add(relation)
        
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
        self.db.query(ContentTagRelation).filter(
            ContentTagRelation.content_id == content.id
        ).delete()
        self.db.delete(content)
        self.db.commit()
    
    def delete_by_ids(self, content_ids: List[int]) -> int:
        self.db.query(ContentTagRelation).filter(
            ContentTagRelation.content_id.in_(content_ids)
        ).delete(synchronize_session=False)
        
        count = self.db.query(Content).filter(
            Content.id.in_(content_ids)
        ).delete(synchronize_session=False)
        self.db.commit()
        return count
    
    def get_without_summary(self) -> List[Content]:
        return self.db.query(Content).filter(Content.summary.is_(None)).all()
    
    def get_favorites(self, skip: int = 0, limit: int = 100) -> List[Content]:
        return self.db.query(Content).filter(
            Content.is_favorite == True
        ).order_by(Content.created_at.desc()).offset(skip).limit(limit).all()
    
    def toggle_favorite(self, content_id: int) -> Optional[Content]:
        content = self.get_by_id(content_id)
        if content:
            content.is_favorite = not content.is_favorite
            self.db.commit()
            self.db.refresh(content)
        return content
    
    def get_by_priority(self, priority: Priority, skip: int = 0, limit: int = 100) -> List[Content]:
        return self.db.query(Content).filter(
            Content.priority == priority
        ).order_by(Content.created_at.desc()).offset(skip).limit(limit).all()
    
    def get_by_tag_id(self, tag_id: int, skip: int = 0, limit: int = 100) -> List[Content]:
        return self.db.query(Content).join(
            ContentTagRelation,
            Content.id == ContentTagRelation.content_id
        ).filter(
            ContentTagRelation.tag_id == tag_id
        ).order_by(Content.created_at.desc()).offset(skip).limit(limit).all()
    
    def search(
        self,
        keyword: Optional[str] = None,
        source_type: Optional[SourceType] = None,
        is_favorite: Optional[bool] = None,
        priority: Optional[Priority] = None,
        tag_ids: Optional[List[int]] = None,
        has_summary: Optional[bool] = None,
        skip: int = 0,
        limit: int = 100
    ) -> List[Content]:
        query = self.db.query(Content)
        
        if keyword:
            keyword_lower = keyword.lower()
            query = query.filter(
                or_(
                    func.lower(Content.title).contains(keyword_lower),
                    func.lower(Content.content).contains(keyword_lower),
                    func.lower(Content.summary).contains(keyword_lower)
                )
            )
        
        if source_type:
            query = query.filter(Content.source_type == source_type)
        
        if is_favorite is not None:
            query = query.filter(Content.is_favorite == is_favorite)
        
        if priority:
            query = query.filter(Content.priority == priority)
        
        if tag_ids:
            query = query.join(
                ContentTagRelation,
                Content.id == ContentTagRelation.content_id
            ).filter(ContentTagRelation.tag_id.in_(tag_ids))
        
        if has_summary is not None:
            if has_summary:
                query = query.filter(Content.summary.isnot(None))
            else:
                query = query.filter(Content.summary.is_(None))
        
        return query.order_by(Content.created_at.desc()).offset(skip).limit(limit).all()
    
    def get_statistics(self) -> Dict[str, Any]:
        total_count = self.db.query(func.count(Content.id)).scalar() or 0
        favorite_count = self.db.query(func.count(Content.id)).filter(
            Content.is_favorite == True
        ).scalar() or 0
        url_count = self.db.query(func.count(Content.id)).filter(
            Content.source_type == SourceType.URL
        ).scalar() or 0
        text_count = self.db.query(func.count(Content.id)).filter(
            Content.source_type == SourceType.TEXT
        ).scalar() or 0
        summary_count = self.db.query(func.count(Content.id)).filter(
            Content.summary.isnot(None)
        ).scalar() or 0
        
        return {
            "total_count": total_count,
            "favorite_count": favorite_count,
            "url_count": url_count,
            "text_count": text_count,
            "summary_count": summary_count,
            "without_summary_count": total_count - summary_count
        }
    
    def increment_read_count(self, content_id: int) -> Optional[Content]:
        content = self.get_by_id(content_id)
        if content:
            content.read_count = (content.read_count or 0) + 1
            self.db.commit()
            self.db.refresh(content)
        return content
    
    def get_by_ids(self, content_ids: List[int]) -> List[Content]:
        return self.db.query(Content).filter(
            Content.id.in_(content_ids)
        ).all()
    
    def bulk_favorite(self, content_ids: List[int], is_favorite: bool) -> int:
        count = self.db.query(Content).filter(
            Content.id.in_(content_ids)
        ).update(
            {Content.is_favorite: is_favorite},
            synchronize_session=False
        )
        self.db.commit()
        return count
