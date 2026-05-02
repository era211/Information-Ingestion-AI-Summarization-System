from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime
from ..models.content import SourceType, Priority


class ContentBase(BaseModel):
    title: str = Field(..., max_length=500)
    content: str
    source_type: SourceType
    source_url: Optional[str] = Field(None, max_length=1000)
    priority: Optional[Priority] = Priority.MEDIUM


class ContentCreate(ContentBase):
    tag_ids: Optional[List[int]] = None


class ContentUpdate(BaseModel):
    title: Optional[str] = Field(None, max_length=500)
    content: Optional[str] = None
    summary: Optional[str] = None
    is_favorite: Optional[bool] = None
    priority: Optional[Priority] = None


class ContentResponse(ContentBase):
    id: int
    summary: Optional[str] = None
    is_favorite: bool = False
    priority: Priority = Priority.MEDIUM
    read_count: int = 0
    tags: List["TagResponse"] = []
    created_at: datetime
    updated_at: Optional[datetime] = None
    
    class Config:
        from_attributes = True


class URLParseRequest(BaseModel):
    url: str = Field(..., max_length=1000)


class BatchContentRequest(BaseModel):
    content_ids: List[int] = Field(..., min_items=1)


class BatchOperationRequest(BaseModel):
    content_ids: List[int] = Field(..., min_items=1)
    operation: str = Field(..., description="favorite/unfavorite/delete/generate_summary/add_tags/remove_tags")
    tag_ids: Optional[List[int]] = None


from ..schemas.tag import TagResponse
ContentResponse.model_rebuild()
