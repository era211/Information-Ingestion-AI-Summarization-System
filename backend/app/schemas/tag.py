from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime


class TagBase(BaseModel):
    name: str = Field(..., max_length=100)
    color: Optional[str] = Field("#1890ff", max_length=20)
    description: Optional[str] = None


class TagCreate(TagBase):
    pass


class TagUpdate(BaseModel):
    name: Optional[str] = Field(None, max_length=100)
    color: Optional[str] = Field(None, max_length=20)
    description: Optional[str] = None


class TagResponse(TagBase):
    id: int
    usage_count: int
    created_at: datetime
    updated_at: Optional[datetime] = None
    
    class Config:
        from_attributes = True


class TagWithContents(TagResponse):
    contents: List["ContentResponse"] = []


from ..schemas.content import ContentResponse
TagWithContents.model_rebuild()


class ContentTagUpdate(BaseModel):
    tag_ids: List[int] = Field(default_factory=list)
