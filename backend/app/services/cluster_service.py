from sqlalchemy.orm import Session
from typing import List, Optional
from ..repositories.cluster_repository import ClusterRepository
from ..schemas.cluster import ClusterCreate, ClusterUpdate
from ..models.cluster import Cluster
from ..models.content import Content


class ClusterService:
    def __init__(self, db: Session):
        self.repository = ClusterRepository(db)
    
    def get_cluster_by_id(self, cluster_id: int) -> Optional[Cluster]:
        return self.repository.get_by_id(cluster_id)
    
    def get_all_clusters(self, skip: int = 0, limit: int = 100) -> List[Cluster]:
        return self.repository.get_all(skip, limit)
    
    def get_cluster_contents(self, cluster_id: int) -> List[Content]:
        return self.repository.get_contents_by_cluster_id(cluster_id)
    
    def create_cluster(self, cluster_data: ClusterCreate) -> Cluster:
        return self.repository.create(cluster_data)
    
    def update_cluster(self, cluster_id: int, cluster_data: ClusterUpdate) -> Optional[Cluster]:
        cluster = self.repository.get_by_id(cluster_id)
        if not cluster:
            return None
        return self.repository.update(cluster, cluster_data)
    
    def delete_cluster(self, cluster_id: int) -> bool:
        cluster = self.repository.get_by_id(cluster_id)
        if not cluster:
            return False
        self.repository.delete(cluster)
        return True
    
    def add_content_to_cluster(self, cluster_id: int, content_id: int, confidence: Optional[float] = None) -> bool:
        cluster = self.repository.get_by_id(cluster_id)
        if not cluster:
            return False
        self.repository.add_content_to_cluster(cluster_id, content_id, confidence)
        return True
    
    def remove_content_from_cluster(self, cluster_id: int, content_id: int) -> bool:
        self.repository.remove_content_from_cluster(cluster_id, content_id)
        return True
