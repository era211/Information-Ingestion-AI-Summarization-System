from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime
from ..models.content import SourceType


class ContentBase(BaseModel):
    title: str = Field(..., max_length=500)
    content: str
    source_type: SourceType
    source_url: Optional[str] = Field(None, max_length=1000)


class ContentCreate(ContentBase):
    pass


class ContentUpdate(BaseModel):
    title: Optional[str] = Field(None, max_length=500)
    content: Optional[str] = None
    summary: Optional[str] = None


class ContentResponse(ContentBase):
    id: int
    summary: Optional[str] = None
    created_at: datetime
    updated_at: Optional[datetime] = None
    
    class Config:
        from_attributes = True


class URLParseRequest(BaseModel):
    url: str = Field(..., max_length=1000)
