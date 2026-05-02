from sqlalchemy import Column, Integer, String, Text, DateTime, Enum, Boolean
from sqlalchemy.sql import func
from ..database import Base
import enum


class SourceType(str, enum.Enum):
    TEXT = "text"
    URL = "url"


class Priority(str, enum.Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    URGENT = "urgent"


class Content(Base):
    __tablename__ = "contents"
    
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(500), nullable=False)
    content = Column(Text, nullable=False)
    source_type = Column(Enum(SourceType), nullable=False)
    source_url = Column(String(1000), nullable=True)
    summary = Column(Text, nullable=True)
    is_favorite = Column(Boolean, default=False, index=True)
    priority = Column(Enum(Priority), default=Priority.MEDIUM, index=True)
    read_count = Column(Integer, default=0)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
