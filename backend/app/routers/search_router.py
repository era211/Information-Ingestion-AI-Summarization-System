from fastapi import APIRouter, Depends, HTTPException, status, Query
from typing import Optional, List
import time
from ..schemas.search import (
    SearchRequest,
    SearchResponse,
    SearchResult,
    KeywordSummaryRequest,
    KeywordSummaryResponse,
    WebContentDetail,
    UnifiedAnalysisRequest,
    UnifiedAnalysisResponse,
    FactSummaryResult,
    TrendAnalysisResult,
    PerspectiveComparisonResult,
    AnalysisTypesResponse,
    AnalysisTypeInfo,
    AnalysisType as SchemaAnalysisType,
    AnalyzeWithResultsRequest
)
from ..services.web_search_service import WebSearchService
from ..services.content_processor_service import ContentProcessorService
from ..services.ai_service import AIService
from ..services.analysis_service import AnalysisService
from ..services.analysis_type import (
    AnalysisType,
    ANALYSIS_TYPE_LABELS,
    ANALYSIS_TYPE_DESCRIPTIONS
)

router = APIRouter(prefix="/api/search", tags=["search"])


@router.get("/analysis-types", response_model=AnalysisTypesResponse)
def get_analysis_types():
    analysis_service = AnalysisService()
    types_info = analysis_service.get_available_analysis_types()
    
    return AnalysisTypesResponse(
        analysis_types=[
            AnalysisTypeInfo(
                type=t["type"],
                label=t["label"],
                description=t["description"],
                enabled=t["enabled"]
            )
            for t in types_info
        ]
    )


@router.post("/", response_model=SearchResponse)
def search_by_keyword(request: SearchRequest):
    start_time = time.time()
    
    if not request.keyword or not request.keyword.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="关键词不能为空"
        )
    
    search_service = WebSearchService()
    processor_service = ContentProcessorService()
    
    raw_results = search_service.search(
        keyword=request.keyword.strip(),
        max_results=request.max_results
    )
    
    processed_results = []
    for result in raw_results:
        cleaned_summary = processor_service.clean_text(result.get("summary", ""))
        cleaned_summary = processor_service.remove_boilerplate(cleaned_summary)
        
        search_result = SearchResult(
            id=result.get("id", 0),
            title=result.get("title", ""),
            summary=cleaned_summary[:1000] if cleaned_summary else None,
            source_url=result.get("source_url", ""),
            source=result.get("source", "未知来源"),
            published_at=result.get("published_at"),
            relevance_score=result.get("relevance_score", 0.0)
        )
        processed_results.append(search_result)
    
    search_time_ms = int((time.time() - start_time) * 1000)
    
    return SearchResponse(
        keyword=request.keyword,
        total_results=len(processed_results),
        results=processed_results,
        search_time_ms=search_time_ms
    )


@router.get("/quick", response_model=SearchResponse)
def quick_search(
    keyword: str = Query(..., min_length=1, max_length=200),
    max_results: int = Query(5, ge=1, le=20)
):
    start_time = time.time()
    
    search_service = WebSearchService()
    processor_service = ContentProcessorService()
    
    raw_results = search_service.search(
        keyword=keyword.strip(),
        max_results=max_results
    )
    
    processed_results = []
    for i, result in enumerate(raw_results):
        cleaned_summary = processor_service.clean_text(result.get("summary", ""))
        cleaned_summary = processor_service.remove_boilerplate(cleaned_summary)
        
        search_result = SearchResult(
            id=i + 1,
            title=result.get("title", ""),
            summary=cleaned_summary[:1000] if cleaned_summary else None,
            source_url=result.get("source_url", ""),
            source=result.get("source", "未知来源"),
            published_at=result.get("published_at"),
            relevance_score=result.get("relevance_score", 0.0)
        )
        processed_results.append(search_result)
    
    search_time_ms = int((time.time() - start_time) * 1000)
    
    return SearchResponse(
        keyword=keyword,
        total_results=len(processed_results),
        results=processed_results,
        search_time_ms=search_time_ms
    )


@router.post("/summarize", response_model=KeywordSummaryResponse)
def summarize_keyword(request: KeywordSummaryRequest):
    if not request.keyword or not request.keyword.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="关键词不能为空"
        )
    
    search_service = WebSearchService()
    processor_service = ContentProcessorService()
    ai_service = AIService()
    
    raw_results = search_service.search(
        keyword=request.keyword.strip(),
        max_results=request.max_results
    )
    
    if not raw_results:
        return KeywordSummaryResponse(
            keyword=request.keyword,
            summary=f"未找到关于\"{request.keyword}\"的相关信息。",
            key_points=[],
            source_count=0,
            sources_used=[]
        )
    
    processed_results, _ = processor_service.process_search_results(raw_results)
    
    summary_result = ai_service.generate_keyword_summary(
        keyword=request.keyword,
        search_results=processed_results,
        summary_style=request.summary_style
    )
    
    if not summary_result:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="生成总结失败"
        )
    
    return KeywordSummaryResponse(
        keyword=request.keyword,
        summary=summary_result.get("summary", ""),
        key_points=summary_result.get("key_points", []),
        source_count=summary_result.get("source_count", 0),
        sources_used=summary_result.get("sources_used", [])
    )


@router.post("/fetch-url", response_model=WebContentDetail)
def fetch_web_content(url: str = Query(..., description="要抓取的网页URL")):
    if not url or not url.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="URL不能为空"
        )
    
    search_service = WebSearchService()
    
    content = search_service.fetch_web_content(url.strip())
    
    if not content:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="无法获取该URL的内容"
        )
    
    return WebContentDetail(
        url=content.get("url", url),
        title=content.get("title", "无标题"),
        content=content.get("content", ""),
        cleaned_content=content.get("cleaned_content", ""),
        word_count=content.get("word_count", 0),
        source_url=content.get("source_url", url)
    )


@router.post("/search-and-summarize")
def search_and_summarize(
    keyword: str = Query(..., min_length=1, max_length=200),
    max_results: int = Query(5, ge=1, le=20),
    summary_style: str = Query("comprehensive", description="comprehensive/concise/bullet")
):
    start_time = time.time()
    
    if not keyword or not keyword.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="关键词不能为空"
        )
    
    search_service = WebSearchService()
    processor_service = ContentProcessorService()
    ai_service = AIService()
    
    search_start = time.time()
    raw_results = search_service.search(
        keyword=keyword.strip(),
        max_results=max_results
    )
    search_time = time.time() - search_start
    
    if not raw_results:
        return {
            "keyword": keyword,
            "search_results": [],
            "summary": f"未找到关于\"{keyword}\"的相关信息。",
            "key_points": [],
            "metrics": {
                "search_time_ms": int(search_time * 1000),
                "total_time_ms": int((time.time() - start_time) * 1000),
                "results_count": 0
            }
        }
    
    processed_results, _ = processor_service.process_search_results(raw_results)
    
    search_results_response = []
    for result in processed_results:
        search_results_response.append({
            "id": result.get("id", 0),
            "title": result.get("title", ""),
            "summary": result.get("cleaned_summary", result.get("summary", "")),
            "source_url": result.get("source_url", ""),
            "source": result.get("source", "未知来源"),
            "relevance_score": result.get("relevance_score", 0.0)
        })
    
    summary_start = time.time()
    summary_result = ai_service.generate_keyword_summary(
        keyword=keyword,
        search_results=processed_results,
        summary_style=summary_style
    )
    summary_time = time.time() - summary_start
    
    total_time = time.time() - start_time
    
    return {
        "keyword": keyword,
        "search_results": search_results_response,
        "summary": summary_result.get("summary", "") if summary_result else "",
        "key_points": summary_result.get("key_points", []) if summary_result else [],
        "sources_used": summary_result.get("sources_used", []) if summary_result else [],
        "metrics": {
            "search_time_ms": int(search_time * 1000),
            "summary_time_ms": int(summary_time * 1000),
            "total_time_ms": int(total_time * 1000),
            "results_count": len(processed_results)
        }
    }


@router.post("/analyze", response_model=UnifiedAnalysisResponse)
def analyze_with_type(request: UnifiedAnalysisRequest):
    start_time = time.time()
    
    if not request.keyword or not request.keyword.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="关键词不能为空"
        )
    
    search_service = WebSearchService()
    processor_service = ContentProcessorService()
    analysis_service = AnalysisService()
    
    search_start = time.time()
    raw_results = search_service.search(
        keyword=request.keyword.strip(),
        max_results=request.max_results
    )
    search_time = time.time() - search_start
    
    search_results_response = []
    for i, result in enumerate(raw_results):
        cleaned_summary = processor_service.clean_text(result.get("summary", ""))
        cleaned_summary = processor_service.remove_boilerplate(cleaned_summary)
        
        search_result = SearchResult(
            id=i + 1,
            title=result.get("title", ""),
            summary=cleaned_summary[:1000] if cleaned_summary else None,
            source_url=result.get("source_url", ""),
            source=result.get("source", "未知来源"),
            published_at=result.get("published_at"),
            relevance_score=result.get("relevance_score", 0.0)
        )
        search_results_response.append(search_result)
    
    if not raw_results:
        return UnifiedAnalysisResponse(
            keyword=request.keyword,
            analysis_type=request.analysis_type.value,
            summary=f"未找到关于\"{request.keyword}\"的相关信息。",
            key_points=[],
            source_count=0,
            sources_used=[],
            confidence=0.0,
            search_results=[],
            metrics={
                "search_time_ms": int(search_time * 1000),
                "analysis_time_ms": 0,
                "total_time_ms": int((time.time() - start_time) * 1000),
                "results_count": 0
            }
        )
    
    processed_results, _ = processor_service.process_search_results(raw_results)
    
    analysis_type_map = {
        SchemaAnalysisType.FACT_SUMMARY: AnalysisType.FACT_SUMMARY,
        SchemaAnalysisType.TREND_ANALYSIS: AnalysisType.TREND_ANALYSIS,
        SchemaAnalysisType.PERSPECTIVE_COMPARISON: AnalysisType.PERSPECTIVE_COMPARISON,
    }
    
    internal_analysis_type = analysis_type_map.get(request.analysis_type, AnalysisType.FACT_SUMMARY)
    
    analysis_start = time.time()
    analysis_result = analysis_service.analyze(
        analysis_type=internal_analysis_type,
        keyword=request.keyword,
        search_results=processed_results,
        summary_style=request.summary_style
    )
    analysis_time = time.time() - analysis_start
    
    total_time = time.time() - start_time
    
    if not analysis_result:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="分析失败"
        )
    
    fact_summary = None
    trend_analysis = None
    perspective_comparison = None
    
    if request.analysis_type == SchemaAnalysisType.FACT_SUMMARY:
        fact_summary = FactSummaryResult(
            summary=analysis_result.get("summary", ""),
            key_points=analysis_result.get("key_points", []),
            confidence=analysis_result.get("confidence", 0.7),
            main_themes=analysis_result.get("main_themes", []),
            facts=analysis_result.get("facts", []),
            uncertainties=analysis_result.get("uncertainties", [])
        )
    elif request.analysis_type == SchemaAnalysisType.TREND_ANALYSIS:
        trend_analysis = TrendAnalysisResult(
            summary=analysis_result.get("summary", ""),
            key_trends=analysis_result.get("key_trends", []),
            timeline=analysis_result.get("timeline", []),
            emerging_signals=analysis_result.get("emerging_signals", []),
            future_outlook=analysis_result.get("future_outlook", {}),
            confidence=analysis_result.get("confidence", 0.7)
        )
    elif request.analysis_type == SchemaAnalysisType.PERSPECTIVE_COMPARISON:
        perspective_comparison = PerspectiveComparisonResult(
            summary=analysis_result.get("summary", ""),
            perspectives=analysis_result.get("perspectives", []),
            consensus_areas=analysis_result.get("consensus_areas", []),
            contested_areas=analysis_result.get("contested_areas", []),
            stance_distribution=analysis_result.get("stance_distribution", {}),
            neutral_assessment=analysis_result.get("neutral_assessment", ""),
            confidence=analysis_result.get("confidence", 0.7)
        )
    
    return UnifiedAnalysisResponse(
        keyword=request.keyword,
        analysis_type=request.analysis_type.value,
        summary=analysis_result.get("summary", ""),
        key_points=analysis_result.get("key_points", []),
        source_count=analysis_result.get("source_count", 0),
        sources_used=analysis_result.get("sources_used", []),
        confidence=analysis_result.get("confidence", 0.7),
        fact_summary=fact_summary,
        trend_analysis=trend_analysis,
        perspective_comparison=perspective_comparison,
        search_results=search_results_response,
        metrics={
            "search_time_ms": int(search_time * 1000),
            "analysis_time_ms": int(analysis_time * 1000),
            "total_time_ms": int(total_time * 1000),
            "results_count": len(processed_results)
        }
    )


@router.post("/analyze-with-results", response_model=UnifiedAnalysisResponse)
def analyze_with_existing_results(request: AnalyzeWithResultsRequest):
    start_time = time.time()
    
    if not request.keyword or not request.keyword.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="关键词不能为空"
        )
    
    if not request.search_results or len(request.search_results) == 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="搜索结果不能为空"
        )
    
    analysis_service = AnalysisService()
    
    processed_results = []
    for result in request.search_results:
        processed_results.append({
            "id": result.id,
            "title": result.title,
            "summary": result.summary,
            "cleaned_summary": result.cleaned_summary or result.summary,
            "source_url": result.source_url,
            "source": result.source,
            "published_at": result.published_at,
            "relevance_score": result.relevance_score
        })
    
    search_results_response = []
    for i, result in enumerate(request.search_results):
        search_result = SearchResult(
            id=result.id,
            title=result.title,
            summary=result.summary,
            source_url=result.source_url,
            source=result.source,
            published_at=result.published_at,
            relevance_score=result.relevance_score
        )
        search_results_response.append(search_result)
    
    analysis_type_map = {
        SchemaAnalysisType.FACT_SUMMARY: AnalysisType.FACT_SUMMARY,
        SchemaAnalysisType.TREND_ANALYSIS: AnalysisType.TREND_ANALYSIS,
        SchemaAnalysisType.PERSPECTIVE_COMPARISON: AnalysisType.PERSPECTIVE_COMPARISON,
    }
    
    internal_analysis_type = analysis_type_map.get(request.analysis_type, AnalysisType.FACT_SUMMARY)
    
    analysis_start = time.time()
    analysis_result = analysis_service.analyze(
        analysis_type=internal_analysis_type,
        keyword=request.keyword,
        search_results=processed_results,
        summary_style=request.summary_style
    )
    analysis_time = time.time() - analysis_start
    
    total_time = time.time() - start_time
    
    if not analysis_result:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="分析失败"
        )
    
    fact_summary = None
    trend_analysis = None
    perspective_comparison = None
    
    if request.analysis_type == SchemaAnalysisType.FACT_SUMMARY:
        fact_summary = FactSummaryResult(
            summary=analysis_result.get("summary", ""),
            key_points=analysis_result.get("key_points", []),
            confidence=analysis_result.get("confidence", 0.7),
            main_themes=analysis_result.get("main_themes", []),
            facts=analysis_result.get("facts", []),
            uncertainties=analysis_result.get("uncertainties", [])
        )
    elif request.analysis_type == SchemaAnalysisType.TREND_ANALYSIS:
        trend_analysis = TrendAnalysisResult(
            summary=analysis_result.get("summary", ""),
            key_trends=analysis_result.get("key_trends", []),
            timeline=analysis_result.get("timeline", []),
            emerging_signals=analysis_result.get("emerging_signals", []),
            future_outlook=analysis_result.get("future_outlook", {}),
            confidence=analysis_result.get("confidence", 0.7)
        )
    elif request.analysis_type == SchemaAnalysisType.PERSPECTIVE_COMPARISON:
        perspective_comparison = PerspectiveComparisonResult(
            summary=analysis_result.get("summary", ""),
            perspectives=analysis_result.get("perspectives", []),
            consensus_areas=analysis_result.get("consensus_areas", []),
            contested_areas=analysis_result.get("contested_areas", []),
            stance_distribution=analysis_result.get("stance_distribution", {}),
            neutral_assessment=analysis_result.get("neutral_assessment", ""),
            confidence=analysis_result.get("confidence", 0.7)
        )
    
    return UnifiedAnalysisResponse(
        keyword=request.keyword,
        analysis_type=request.analysis_type.value,
        summary=analysis_result.get("summary", ""),
        key_points=analysis_result.get("key_points", []),
        source_count=analysis_result.get("source_count", 0),
        sources_used=analysis_result.get("sources_used", []),
        confidence=analysis_result.get("confidence", 0.7),
        fact_summary=fact_summary,
        trend_analysis=trend_analysis,
        perspective_comparison=perspective_comparison,
        search_results=search_results_response,
        metrics={
            "search_time_ms": 0,
            "analysis_time_ms": int(analysis_time * 1000),
            "total_time_ms": int(total_time * 1000),
            "results_count": len(request.search_results)
        }
    )
