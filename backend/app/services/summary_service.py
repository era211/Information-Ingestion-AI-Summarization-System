from sqlalchemy.orm import Session
from typing import List, Optional
from ..repositories.summary_repository import SummaryRepository
from ..schemas.summary import SummaryCreate, SummaryUpdate
from ..models.summary import Summary


class SummaryService:
    def __init__(self, db: Session):
        self.repository = SummaryRepository(db)
    
    def get_summary_by_id(self, summary_id: int) -> Optional[Summary]:
        return self.repository.get_by_id(summary_id)
    
    def get_all_summaries(self, skip: int = 0, limit: int = 100) -> List[Summary]:
        return self.repository.get_all(skip, limit)
    
    def get_summaries_by_type(self, summary_type: str, skip: int = 0, limit: int = 100) -> List[Summary]:
        return self.repository.get_by_type(summary_type, skip, limit)
    
    def create_summary(self, summary_data: SummaryCreate) -> Summary:
        return self.repository.create(summary_data)
    
    def update_summary(self, summary_id: int, summary_data: SummaryUpdate) -> Optional[Summary]:
        summary = self.repository.get_by_id(summary_id)
        if not summary:
            return None
        return self.repository.update(summary, summary_data)
    
    def delete_summary(self, summary_id: int) -> bool:
        summary = self.repository.get_by_id(summary_id)
        if not summary:
            return False
        self.repository.delete(summary)
        return True
