from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime


class ClusterBase(BaseModel):
    name: str = Field(..., max_length=500)
    description: Optional[str] = None


class ClusterCreate(ClusterBase):
    pass


class ClusterUpdate(BaseModel):
    name: Optional[str] = Field(None, max_length=500)
    description: Optional[str] = None


class ClusterResponse(ClusterBase):
    id: int
    created_at: datetime
    updated_at: Optional[datetime] = None
    
    class Config:
        from_attributes = True


class ClusterWithContents(ClusterResponse):
    contents: List["ContentResponse"] = []


from ..schemas.content import ContentResponse
ClusterWithContents.model_rebuild()
