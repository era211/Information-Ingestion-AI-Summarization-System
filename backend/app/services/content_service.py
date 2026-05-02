from sqlalchemy.orm import Session
from typing import List, Optional, Dict, Any
from ..repositories.content_repository import ContentRepository
from ..schemas.content import ContentCreate, ContentUpdate
from ..models.content import Content, Priority, SourceType
from ..models.tag import Tag


class ContentService:
    def __init__(self, db: Session):
        self.repository = ContentRepository(db)
    
    def get_content_by_id(self, content_id: int) -> Optional[Content]:
        return self.repository.get_by_id(content_id)
    
    def get_all_contents(self, skip: int = 0, limit: int = 100) -> List[Content]:
        return self.repository.get_all(skip, limit)
    
    def create_content(self, content_data: ContentCreate) -> Content:
        return self.repository.create(content_data)
    
    def update_content(self, content_id: int, content_data: ContentUpdate) -> Optional[Content]:
        content = self.repository.get_by_id(content_id)
        if not content:
            return None
        return self.repository.update(content, content_data)
    
    def delete_content(self, content_id: int) -> bool:
        content = self.repository.get_by_id(content_id)
        if not content:
            return False
        self.repository.delete(content)
        return True
    
    def delete_contents_by_ids(self, content_ids: List[int]) -> int:
        return self.repository.delete_by_ids(content_ids)
    
    def get_favorite_contents(self, skip: int = 0, limit: int = 100) -> List[Content]:
        return self.repository.get_favorites(skip, limit)
    
    def toggle_favorite(self, content_id: int) -> Optional[Content]:
        return self.repository.toggle_favorite(content_id)
    
    def get_contents_by_priority(self, priority: Priority, skip: int = 0, limit: int = 100) -> List[Content]:
        return self.repository.get_by_priority(priority, skip, limit)
    
    def search_contents(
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
        return self.repository.search(
            keyword=keyword,
            source_type=source_type,
            is_favorite=is_favorite,
            priority=priority,
            tag_ids=tag_ids,
            has_summary=has_summary,
            skip=skip,
            limit=limit
        )
    
    def get_statistics(self) -> Dict[str, Any]:
        return self.repository.get_statistics()
    
    def increment_read_count(self, content_id: int) -> Optional[Content]:
        return self.repository.increment_read_count(content_id)
    
    def get_contents_by_ids(self, content_ids: List[int]) -> List[Content]:
        return self.repository.get_by_ids(content_ids)
    
    def bulk_favorite(self, content_ids: List[int], is_favorite: bool) -> int:
        return self.repository.bulk_favorite(content_ids, is_favorite)
