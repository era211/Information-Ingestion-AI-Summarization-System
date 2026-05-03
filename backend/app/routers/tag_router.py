from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from ..database import get_db
from ..schemas.tag import (
    TagCreate,
    TagUpdate,
    TagResponse,
    TagWithContents,
    ContentTagUpdate
)
from ..schemas.content import ContentResponse
from ..services.tag_service import TagService
from ..services.content_service import ContentService

router = APIRouter(prefix="/api/tags", tags=["tags"])


@router.get("/", response_model=List[TagResponse])
def get_tags(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
    db: Session = Depends(get_db)
):
    service = TagService(db)
    return service.get_all_tags(skip, limit)


@router.get("/popular", response_model=List[TagResponse])
def get_popular_tags(
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db)
):
    service = TagService(db)
    return service.get_popular_tags(limit)


@router.get("/search", response_model=List[TagResponse])
def search_tags(
    keyword: str = Query(..., min_length=1),
    db: Session = Depends(get_db)
):
    service = TagService(db)
    return service.search_tags(keyword)


@router.get("/{tag_id}", response_model=TagWithContents)
def get_tag(tag_id: int, db: Session = Depends(get_db)):
    tag_service = TagService(db)
    content_service = ContentService(db)
    
    tag = tag_service.get_tag_by_id(tag_id)
    if not tag:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Tag not found"
        )
    
    contents = tag_service.repository.get_contents_by_tag_id(tag_id)
    
    result = TagWithContents(
        id=tag.id,
        name=tag.name,
        color=tag.color,
        description=tag.description,
        usage_count=tag.usage_count,
        created_at=tag.created_at,
        updated_at=tag.updated_at,
        contents=[ContentResponse.model_validate(c) for c in contents]
    )
    return result


@router.post("/", response_model=TagResponse, status_code=status.HTTP_201_CREATED)
def create_tag(tag_data: TagCreate, db: Session = Depends(get_db)):
    service = TagService(db)
    existing = service.get_tag_by_name(tag_data.name)
    if existing:
        return existing
    return service.create_tag(tag_data)


@router.put("/{tag_id}", response_model=TagResponse)
def update_tag(
    tag_id: int,
    tag_data: TagUpdate,
    db: Session = Depends(get_db)
):
    service = TagService(db)
    tag = service.update_tag(tag_id, tag_data)
    if not tag:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Tag not found"
        )
    return tag


@router.delete("/{tag_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_tag(tag_id: int, db: Session = Depends(get_db)):
    service = TagService(db)
    success = service.delete_tag(tag_id)
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Tag not found"
        )


@router.get("/content/{content_id}", response_model=List[TagResponse])
def get_content_tags(content_id: int, db: Session = Depends(get_db)):
    service = TagService(db)
    return service.get_tags_by_content_id(content_id)


@router.put("/content/{content_id}", response_model=List[TagResponse])
def update_content_tags(
    content_id: int,
    tag_data: ContentTagUpdate,
    db: Session = Depends(get_db)
):
    content_service = ContentService(db)
    content = content_service.get_content_by_id(content_id)
    if not content:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Content not found"
        )
    
    tag_service = TagService(db)
    tag_service.update_content_tags(content_id, tag_data.tag_ids)
    return tag_service.get_tags_by_content_id(content_id)


@router.post("/{tag_id}/contents/{content_id}", status_code=status.HTTP_201_CREATED)
def add_tag_to_content(
    tag_id: int,
    content_id: int,
    db: Session = Depends(get_db)
):
    tag_service = TagService(db)
    content_service = ContentService(db)
    
    tag = tag_service.get_tag_by_id(tag_id)
    if not tag:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Tag not found"
        )
    
    content = content_service.get_content_by_id(content_id)
    if not content:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Content not found"
        )
    
    tag_service.add_tag_to_content(tag_id, content_id)
    return {"message": "Tag added to content successfully"}


@router.delete("/{tag_id}/contents/{content_id}", status_code=status.HTTP_204_NO_CONTENT)
def remove_tag_from_content(
    tag_id: int,
    content_id: int,
    db: Session = Depends(get_db)
):
    tag_service = TagService(db)
    tag_service.remove_tag_from_content(tag_id, content_id)
