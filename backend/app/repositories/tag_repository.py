from sqlalchemy.orm import Session
from typing import List, Optional
from sqlalchemy import func
from ..models.tag import Tag
from ..models.content_tag_relation import ContentTagRelation
from ..models.content import Content
from ..schemas.tag import TagCreate, TagUpdate


class TagRepository:
    def __init__(self, db: Session):
        self.db = db
    
    def get_by_id(self, tag_id: int) -> Optional[Tag]:
        return self.db.query(Tag).filter(Tag.id == tag_id).first()
    
    def get_by_name(self, name: str) -> Optional[Tag]:
        return self.db.query(Tag).filter(Tag.name == name).first()
    
    def get_all(self, skip: int = 0, limit: int = 100) -> List[Tag]:
        return self.db.query(Tag).order_by(Tag.usage_count.desc()).offset(skip).limit(limit).all()
    
    def get_popular(self, limit: int = 20) -> List[Tag]:
        return self.db.query(Tag).filter(Tag.usage_count > 0).order_by(
            Tag.usage_count.desc()
        ).limit(limit).all()
    
    def get_by_content_id(self, content_id: int) -> List[Tag]:
        return self.db.query(Tag).join(
            ContentTagRelation,
            Tag.id == ContentTagRelation.tag_id
        ).filter(
            ContentTagRelation.content_id == content_id
        ).all()
    
    def get_contents_by_tag_id(self, tag_id: int) -> List[Content]:
        return self.db.query(Content).join(
            ContentTagRelation,
            Content.id == ContentTagRelation.content_id
        ).filter(
            ContentTagRelation.tag_id == tag_id
        ).order_by(Content.created_at.desc()).all()
    
    def create(self, tag_data: TagCreate) -> Tag:
        existing = self.get_by_name(tag_data.name)
        if existing:
            return existing
        
        tag = Tag(**tag_data.model_dump())
        self.db.add(tag)
        self.db.commit()
        self.db.refresh(tag)
        return tag
    
    def update(self, tag: Tag, tag_data: TagUpdate) -> Tag:
        update_data = tag_data.model_dump(exclude_unset=True)
        for key, value in update_data.items():
            setattr(tag, key, value)
        self.db.commit()
        self.db.refresh(tag)
        return tag
    
    def delete(self, tag: Tag) -> None:
        self.db.query(ContentTagRelation).filter(
            ContentTagRelation.tag_id == tag.id
        ).delete()
        self.db.delete(tag)
        self.db.commit()
    
    def add_tag_to_content(self, tag_id: int, content_id: int) -> bool:
        existing = self.db.query(ContentTagRelation).filter(
            ContentTagRelation.tag_id == tag_id,
            ContentTagRelation.content_id == content_id
        ).first()
        
        if existing:
            return True
        
        relation = ContentTagRelation(
            tag_id=tag_id,
            content_id=content_id
        )
        self.db.add(relation)
        
        tag = self.get_by_id(tag_id)
        if tag:
            tag.usage_count = tag.usage_count + 1
        
        self.db.commit()
        return True
    
    def remove_tag_from_content(self, tag_id: int, content_id: int) -> None:
        relation = self.db.query(ContentTagRelation).filter(
            ContentTagRelation.tag_id == tag_id,
            ContentTagRelation.content_id == content_id
        ).first()
        
        if relation:
            self.db.delete(relation)
            
            tag = self.get_by_id(tag_id)
            if tag and tag.usage_count > 0:
                tag.usage_count = tag.usage_count - 1
            
            self.db.commit()
    
    def update_content_tags(self, content_id: int, tag_ids: List[int]) -> None:
        self.db.query(ContentTagRelation).filter(
            ContentTagRelation.content_id == content_id
        ).delete()
        
        for tag_id in tag_ids:
            self.add_tag_to_content(tag_id, content_id)
        
        self.db.commit()
    
    def search_tags(self, keyword: str) -> List[Tag]:
        return self.db.query(Tag).filter(
            Tag.name.ilike(f"%{keyword}%")
        ).order_by(Tag.usage_count.desc()).limit(20).all()
    
    def get_or_create(self, name: str, color: str = "#1890ff") -> Tag:
        tag = self.get_by_name(name)
        if tag:
            return tag
        
        tag = Tag(name=name, color=color)
        self.db.add(tag)
        self.db.commit()
        self.db.refresh(tag)
        return tag
