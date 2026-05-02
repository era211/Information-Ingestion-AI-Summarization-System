from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from ..database import get_db
from ..schemas.content import (
    ContentCreate,
    ContentUpdate,
    ContentResponse,
    URLParseRequest
)
from ..models.content import SourceType
from ..services.content_service import ContentService
from ..services.url_parser_service import URLParserService
from ..services.ai_service import AIService

router = APIRouter(prefix="/api/contents", tags=["contents"])


@router.get("/", response_model=List[ContentResponse])
def get_contents(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    service = ContentService(db)
    return service.get_all_contents(skip, limit)


@router.get("/{content_id}", response_model=ContentResponse)
def get_content(content_id: int, db: Session = Depends(get_db)):
    service = ContentService(db)
    content = service.get_content_by_id(content_id)
    if not content:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Content not found"
        )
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
