from sqlalchemy.orm import Session
from typing import List, Optional
from ..repositories.tag_repository import TagRepository
from ..schemas.tag import TagCreate, TagUpdate
from ..models.tag import Tag


class TagService:
    def __init__(self, db: Session):
        self.repository = TagRepository(db)
    
    def get_tag_by_id(self, tag_id: int) -> Optional[Tag]:
        return self.repository.get_by_id(tag_id)
    
    def get_tag_by_name(self, name: str) -> Optional[Tag]:
        return self.repository.get_by_name(name)
    
    def get_all_tags(self, skip: int = 0, limit: int = 100) -> List[Tag]:
        return self.repository.get_all(skip, limit)
    
    def get_popular_tags(self, limit: int = 20) -> List[Tag]:
        return self.repository.get_popular(limit)
    
    def get_tags_by_content_id(self, content_id: int) -> List[Tag]:
        return self.repository.get_by_content_id(content_id)
    
    def create_tag(self, tag_data: TagCreate) -> Tag:
        return self.repository.create(tag_data)
    
    def update_tag(self, tag_id: int, tag_data: TagUpdate) -> Optional[Tag]:
        tag = self.repository.get_by_id(tag_id)
        if not tag:
            return None
        return self.repository.update(tag, tag_data)
    
    def delete_tag(self, tag_id: int) -> bool:
        tag = self.repository.get_by_id(tag_id)
        if not tag:
            return False
        self.repository.delete(tag)
        return True
    
    def add_tag_to_content(self, tag_id: int, content_id: int) -> bool:
        tag = self.repository.get_by_id(tag_id)
        if not tag:
            return False
        return self.repository.add_tag_to_content(tag_id, content_id)
    
    def remove_tag_from_content(self, tag_id: int, content_id: int) -> None:
        self.repository.remove_tag_from_content(tag_id, content_id)
    
    def update_content_tags(self, content_id: int, tag_ids: List[int]) -> None:
        self.repository.update_content_tags(content_id, tag_ids)
    
    def search_tags(self, keyword: str) -> List[Tag]:
        return self.repository.search_tags(keyword)
    
    def get_or_create_tag(self, name: str, color: str = "#1890ff") -> Tag:
        return self.repository.get_or_create(name, color)
