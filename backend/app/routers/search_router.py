from fastapi import APIRouter, Depends, HTTPException, status, Query
from typing import Optional, List
import time
from ..schemas.search import (
    SearchRequest,
    SearchResponse,
    SearchResult,
    KeywordSummaryRequest,
    KeywordSummaryResponse,
    WebContentDetail
)
from ..services.web_search_service import WebSearchService
from ..services.content_processor_service import ContentProcessorService
from ..services.ai_service import AIService

router = APIRouter(prefix="/api/search", tags=["search"])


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
