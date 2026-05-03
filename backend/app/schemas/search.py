from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from datetime import datetime
from enum import Enum


class AnalysisType(str, Enum):
    FACT_SUMMARY = "fact_summary"
    TREND_ANALYSIS = "trend_analysis"
    PERSPECTIVE_COMPARISON = "perspective_comparison"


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


class UnifiedAnalysisRequest(BaseModel):
    keyword: str = Field(..., min_length=1, max_length=200)
    max_results: int = Field(5, ge=1, le=20)
    summary_style: str = Field("comprehensive", description="comprehensive/concise/bullet")
    analysis_type: AnalysisType = Field(AnalysisType.FACT_SUMMARY, description="分析类型：fact_summary/trend_analysis/perspective_comparison")


class FactSummaryResult(BaseModel):
    summary: str
    key_points: List[str]
    confidence: float = 0.7
    main_themes: List[str] = []
    facts: List[Dict[str, Any]] = []
    uncertainties: List[str] = []


class TrendItem(BaseModel):
    trend_name: str
    description: str
    confidence: float = 0.5


class TimelineEvent(BaseModel):
    time: str
    event: str
    impact: str = "中等"


class TrendAnalysisResult(BaseModel):
    summary: str
    key_trends: List[TrendItem] = []
    timeline: List[TimelineEvent] = []
    emerging_signals: List[str] = []
    future_outlook: Dict[str, str] = {}
    confidence: float = 0.7


class PerspectiveItem(BaseModel):
    source: str
    stance: str
    key_points: List[str] = []
    evidence_strength: str = "未知"


class ContestedArea(BaseModel):
    topic: str
    perspectives: List[str] = []


class StanceDistribution(BaseModel):
    support: int = 0
    oppose: int = 0
    neutral: int = 0
    total: int = 0


class PerspectiveComparisonResult(BaseModel):
    summary: str
    perspectives: List[PerspectiveItem] = []
    consensus_areas: List[str] = []
    contested_areas: List[ContestedArea] = []
    stance_distribution: StanceDistribution = StanceDistribution()
    neutral_assessment: str = ""
    confidence: float = 0.7


class UnifiedAnalysisResponse(BaseModel):
    keyword: str
    analysis_type: str
    summary: str
    key_points: List[str] = []
    source_count: int = 0
    sources_used: List[str] = []
    confidence: float = 0.7
    fact_summary: Optional[FactSummaryResult] = None
    trend_analysis: Optional[TrendAnalysisResult] = None
    perspective_comparison: Optional[PerspectiveComparisonResult] = None
    metrics: Optional[Dict[str, Any]] = None
    search_results: List[SearchResult] = []


class AnalysisTypeInfo(BaseModel):
    type: str
    label: str
    description: str
    enabled: bool = True


class AnalysisTypesResponse(BaseModel):
    analysis_types: List[AnalysisTypeInfo]


class SearchResultInput(BaseModel):
    id: int
    title: str = Field(..., max_length=500)
    summary: Optional[str] = Field(None, max_length=1000)
    source_url: str = Field(..., max_length=1000)
    source: str = Field(..., max_length=100)
    published_at: Optional[datetime] = None
    relevance_score: float = 0.0
    cleaned_summary: Optional[str] = None


class AnalyzeWithResultsRequest(BaseModel):
    keyword: str = Field(..., min_length=1, max_length=200)
    summary_style: str = Field("comprehensive", description="comprehensive/concise/bullet")
    analysis_type: AnalysisType = Field(AnalysisType.FACT_SUMMARY, description="分析类型：fact_summary/trend_analysis/perspective_comparison")
    search_results: List[SearchResultInput] = Field(..., description="已有的搜索结果数据")
