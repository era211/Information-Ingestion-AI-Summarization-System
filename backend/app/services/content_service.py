from sqlalchemy.orm import Session
from typing import List, Optional
from ..repositories.content_repository import ContentRepository
from ..schemas.content import ContentCreate, ContentUpdate
from ..models.content import Content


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
