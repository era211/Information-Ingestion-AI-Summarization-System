from sqlalchemy.orm import Session
from typing import List, Optional
from ..models.cluster import Cluster
from ..models.content_cluster_relation import ContentClusterRelation
from ..models.content import Content
from ..schemas.cluster import ClusterCreate, ClusterUpdate


class ClusterRepository:
    def __init__(self, db: Session):
        self.db = db
    
    def get_by_id(self, cluster_id: int) -> Optional[Cluster]:
        return self.db.query(Cluster).filter(Cluster.id == cluster_id).first()
    
    def get_all(self, skip: int = 0, limit: int = 100) -> List[Cluster]:
        return self.db.query(Cluster).order_by(Cluster.created_at.desc()).offset(skip).limit(limit).all()
    
    def get_by_content_id(self, content_id: int) -> List[Cluster]:
        return self.db.query(Cluster).join(
            ContentClusterRelation,
            Cluster.id == ContentClusterRelation.cluster_id
        ).filter(
            ContentClusterRelation.content_id == content_id
        ).all()
    
    def get_contents_by_cluster_id(self, cluster_id: int) -> List[Content]:
        return self.db.query(Content).join(
            ContentClusterRelation,
            Content.id == ContentClusterRelation.content_id
        ).filter(
            ContentClusterRelation.cluster_id == cluster_id
        ).order_by(Content.created_at.desc()).all()
    
    def create(self, cluster_data: ClusterCreate) -> Cluster:
        cluster = Cluster(**cluster_data.model_dump())
        self.db.add(cluster)
        self.db.commit()
        self.db.refresh(cluster)
        return cluster
    
    def update(self, cluster: Cluster, cluster_data: ClusterUpdate) -> Cluster:
        update_data = cluster_data.model_dump(exclude_unset=True)
        for key, value in update_data.items():
            setattr(cluster, key, value)
        self.db.commit()
        self.db.refresh(cluster)
        return cluster
    
    def delete(self, cluster: Cluster) -> None:
        self.db.query(ContentClusterRelation).filter(
            ContentClusterRelation.cluster_id == cluster.id
        ).delete()
        self.db.delete(cluster)
        self.db.commit()
    
    def add_content_to_cluster(self, cluster_id: int, content_id: int, confidence: Optional[float] = None) -> None:
        relation = ContentClusterRelation(
            cluster_id=cluster_id,
            content_id=content_id,
            confidence=confidence
        )
        self.db.add(relation)
        self.db.commit()
    
    def remove_content_from_cluster(self, cluster_id: int, content_id: int) -> None:
        self.db.query(ContentClusterRelation).filter(
            ContentClusterRelation.cluster_id == cluster_id,
            ContentClusterRelation.content_id == content_id
        ).delete()
        self.db.commit()
    
    def clear_content_clusters(self, content_id: int) -> None:
        self.db.query(ContentClusterRelation).filter(
            ContentClusterRelation.content_id == content_id
        ).delete()
        self.db.commit()
