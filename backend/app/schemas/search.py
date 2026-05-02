from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime


class SearchResult(BaseModel):
    id: int
    title: str = Field(..., max_length=500)
    summary: Optional[str] = Field(None, max_length=1000)
    source_url: str = Field(..., max_length=1000)
    source: str = Field(..., max_length=100)
    published_at: Optional[datetime] = None
    relevance_score: float = 0.0


class SearchRequest(BaseModel):
    keyword: str = Field(..., min_length=1, max_length=200)
    max_results: int = Field(5, ge=1, le=20)
    include_content: bool = Field(False)


class SearchResponse(BaseModel):
    keyword: str
    total_results: int
    results: List[SearchResult]
    search_time_ms: int = 0


class WebContentDetail(BaseModel):
    url: str
    title: str
    content: str
    cleaned_content: str
    word_count: int
    source_url: str


class KeywordSummaryRequest(BaseModel):
    keyword: str
    search_results: Optional[List[int]] = None
    max_results: int = Field(5, ge=1, le=20)
    summary_style: str = Field("comprehensive", description="comprehensive/concise/bullet")


class KeywordSummaryResponse(BaseModel):
    keyword: str
    summary: str
    key_points: List[str]
    source_count: int
    sources_used: List[str]
