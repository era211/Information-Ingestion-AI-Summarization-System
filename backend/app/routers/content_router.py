from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from typing import List, Optional, Dict, Any
from ..database import get_db
from ..schemas.content import (
    ContentCreate,
    ContentUpdate,
    ContentResponse,
    URLParseRequest,
    BatchContentRequest,
    BatchOperationRequest
)
from ..models.content import SourceType, Priority
from ..services.content_service import ContentService
from ..services.url_parser_service import URLParserService
from ..services.ai_service import AIService
from ..services.tag_service import TagService

router = APIRouter(prefix="/api/contents", tags=["contents"])


@router.get("/", response_model=List[ContentResponse])
def get_contents(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
    db: Session = Depends(get_db)
):
    service = ContentService(db)
    return service.get_all_contents(skip, limit)


@router.get("/search", response_model=List[ContentResponse])
def search_contents(
    keyword: Optional[str] = Query(None),
    source_type: Optional[SourceType] = Query(None),
    is_favorite: Optional[bool] = Query(None),
    priority: Optional[Priority] = Query(None),
    tag_ids: Optional[List[int]] = Query(None),
    has_summary: Optional[bool] = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
    db: Session = Depends(get_db)
):
    service = ContentService(db)
    return service.search_contents(
        keyword=keyword,
        source_type=source_type,
        is_favorite=is_favorite,
        priority=priority,
        tag_ids=tag_ids,
        has_summary=has_summary,
        skip=skip,
        limit=limit
    )


@router.get("/favorites", response_model=List[ContentResponse])
def get_favorites(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
    db: Session = Depends(get_db)
):
    service = ContentService(db)
    return service.get_favorite_contents(skip, limit)


@router.get("/statistics")
def get_statistics(db: Session = Depends(get_db)):
    service = ContentService(db)
    return service.get_statistics()


@router.get("/{content_id}", response_model=ContentResponse)
def get_content(content_id: int, db: Session = Depends(get_db)):
    service = ContentService(db)
    content = service.get_content_by_id(content_id)
    if not content:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Content not found"
        )
    
    service.increment_read_count(content_id)
    
    tag_service = TagService(db)
    tags = tag_service.get_tags_by_content_id(content_id)
    content.tags = tags
    
    return content


@router.post("/", response_model=ContentResponse, status_code=status.HTTP_201_CREATED)
def create_content(content_data: ContentCreate, db: Session = Depends(get_db)):
    service = ContentService(db)
    return service.create_content(content_data)


@router.post("/parse-url", response_model=ContentResponse, status_code=status.HTTP_201_CREATED)
def parse_and_create_content(url_request: URLParseRequest, db: Session = Depends(get_db)):
    parser_service = URLParserService()
    parsed_data = parser_service.parse_url(url_request.url)
    
    if not parsed_data:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Failed to parse URL"
        )
    
    content_data = ContentCreate(
        title=parsed_data["title"],
        content=parsed_data["content"],
        source_type=SourceType.URL,
        source_url=parsed_data["source_url"]
    )
    
    service = ContentService(db)
    return service.create_content(content_data)


@router.put("/{content_id}", response_model=ContentResponse)
def update_content(
    content_id: int, 
    content_data: ContentUpdate, 
    db: Session = Depends(get_db)
):
    service = ContentService(db)
    content = service.update_content(content_id, content_data)
    if not content:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Content not found"
        )
    return content


@router.delete("/{content_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_content(content_id: int, db: Session = Depends(get_db)):
    service = ContentService(db)
    success = service.delete_content(content_id)
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Content not found"
        )


@router.post("/{content_id}/toggle-favorite", response_model=ContentResponse)
def toggle_favorite(content_id: int, db: Session = Depends(get_db)):
    service = ContentService(db)
    content = service.toggle_favorite(content_id)
    if not content:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Content not found"
        )
    return content


@router.post("/{content_id}/generate-summary", response_model=ContentResponse)
def generate_summary_for_content(content_id: int, db: Session = Depends(get_db)):
    content_service = ContentService(db)
    content = content_service.get_content_by_id(content_id)
    
    if not content:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Content not found"
        )
    
    ai_service = AIService()
    summary = ai_service.generate_summary(content.content)
    
    if not summary:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to generate summary"
        )
    
    update_data = ContentUpdate(summary=summary)
    return content_service.update_content(content_id, update_data)


@router.post("/batch-operation")
def batch_operation(
    request: BatchOperationRequest,
    db: Session = Depends(get_db)
):
    content_service = ContentService(db)
    tag_service = TagService(db)
    ai_service = AIService()
    
    if not request.content_ids:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No content IDs provided"
        )
    
    operation = request.operation
    count = 0
    
    if operation == "favorite":
        count = content_service.bulk_favorite(request.content_ids, True)
    elif operation == "unfavorite":
        count = content_service.bulk_favorite(request.content_ids, False)
    elif operation == "delete":
        count = content_service.delete_contents_by_ids(request.content_ids)
    elif operation == "generate_summary":
        contents = content_service.get_contents_by_ids(request.content_ids)
        for content in contents:
            if not content.summary:
                summary = ai_service.generate_summary(content.content)
                if summary:
                    content_service.update_content(
                        content.id,
                        ContentUpdate(summary=summary)
                    )
                    count += 1
    elif operation == "add_tags" and request.tag_ids:
        for content_id in request.content_ids:
            for tag_id in request.tag_ids:
                tag_service.add_tag_to_content(tag_id, content_id)
            count += 1
    elif operation == "remove_tags" and request.tag_ids:
        for content_id in request.content_ids:
            for tag_id in request.tag_ids:
                tag_service.remove_tag_from_content(tag_id, content_id)
            count += 1
    else:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid operation: {operation}"
        )
    
    return {"message": f"Successfully processed {count} items", "count": count}
