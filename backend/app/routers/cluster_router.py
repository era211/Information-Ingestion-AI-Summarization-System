from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Dict, Any
from ..database import get_db
from ..schemas.cluster import (
    ClusterCreate,
    ClusterUpdate,
    ClusterResponse,
    ClusterWithContents
)
from ..schemas.content import ContentResponse
from ..services.cluster_service import ClusterService
from ..services.content_service import ContentService
from ..services.clustering_service import ClusteringService

router = APIRouter(prefix="/api/clusters", tags=["clusters"])


@router.get("/", response_model=List[ClusterResponse])
def get_clusters(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    service = ClusterService(db)
    return service.get_all_clusters(skip, limit)


@router.get("/{cluster_id}", response_model=ClusterWithContents)
def get_cluster(cluster_id: int, db: Session = Depends(get_db)):
    service = ClusterService(db)
    cluster = service.get_cluster_by_id(cluster_id)
    if not cluster:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Cluster not found"
        )
    
    contents = service.get_cluster_contents(cluster_id)
    
    result = ClusterWithContents(
        id=cluster.id,
        name=cluster.name,
        description=cluster.description,
        created_at=cluster.created_at,
        updated_at=cluster.updated_at,
        contents=[ContentResponse.model_validate(c) for c in contents]
    )
    return result


@router.post("/", response_model=ClusterResponse, status_code=status.HTTP_201_CREATED)
def create_cluster(cluster_data: ClusterCreate, db: Session = Depends(get_db)):
    service = ClusterService(db)
    return service.create_cluster(cluster_data)


@router.put("/{cluster_id}", response_model=ClusterResponse)
def update_cluster(
    cluster_id: int, 
    cluster_data: ClusterUpdate, 
    db: Session = Depends(get_db)
):
    service = ClusterService(db)
    cluster = service.update_cluster(cluster_id, cluster_data)
    if not cluster:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Cluster not found"
        )
    return cluster


@router.delete("/{cluster_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_cluster(cluster_id: int, db: Session = Depends(get_db)):
    service = ClusterService(db)
    success = service.delete_cluster(cluster_id)
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Cluster not found"
        )


@router.post("/run-clustering", response_model=List[Dict[str, Any]])
def run_clustering(n_clusters: int = 5, db: Session = Depends(get_db)):
    content_service = ContentService(db)
    cluster_service = ClusterService(db)
    clustering_service = ClusteringService()
    
    contents = content_service.get_all_contents(limit=1000)
    
    if not contents:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No contents to cluster"
        )
    
    content_dicts = [
        {
            "id": c.id,
            "title": c.title,
            "content": c.content,
            "created_at": c.created_at
        }
        for c in contents
    ]
    
    clusters = clustering_service.cluster_contents(content_dicts, n_clusters)
    
    for cluster_data in clusters:
        cluster_create = ClusterCreate(
            name=cluster_data["name"],
            description=cluster_data["description"]
        )
        cluster = cluster_service.create_cluster(cluster_create)
        
        for content in cluster_data["contents"]:
            cluster_service.add_content_to_cluster(
                cluster.id, 
                content["id"],
                confidence=0.8
            )
    
    return clusters


@router.post("/{cluster_id}/contents/{content_id}", status_code=status.HTTP_201_CREATED)
def add_content_to_cluster(
    cluster_id: int, 
    content_id: int, 
    db: Session = Depends(get_db)
):
    service = ClusterService(db)
    success = service.add_content_to_cluster(cluster_id, content_id)
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Cluster not found"
        )
    return {"message": "Content added to cluster successfully"}


@router.delete("/{cluster_id}/contents/{content_id}", status_code=status.HTTP_204_NO_CONTENT)
def remove_content_from_cluster(
    cluster_id: int, 
    content_id: int, 
    db: Session = Depends(get_db)
):
    service = ClusterService(db)
    service.remove_content_from_cluster(cluster_id, content_id)
