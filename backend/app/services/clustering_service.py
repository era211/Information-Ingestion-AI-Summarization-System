from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.cluster import KMeans
from typing import List, Dict, Tuple
import numpy as np


class ClusteringService:
    def __init__(self):
        self.vectorizer = TfidfVectorizer(
            max_features=1000,
            stop_words="english"
        )
    
    def cluster_contents(
        self, 
        contents: List[Dict], 
        n_clusters: int = 5
    ) -> List[Dict]:
        if not contents:
            return []
        
        if len(contents) < n_clusters:
            n_clusters = max(1, len(contents) // 2)
        
        texts = [f"{c['title']} {c['content'][:1000]}" for c in contents]
        
        try:
            tfidf_matrix = self.vectorizer.fit_transform(texts)
            
            if n_clusters > 0:
                kmeans = KMeans(n_clusters=n_clusters, random_state=42)
                cluster_labels = kmeans.fit_predict(tfidf_matrix)
            else:
                cluster_labels = [0] * len(contents)
            
            clusters = self._group_by_clusters(contents, cluster_labels, n_clusters)
            
            return clusters
            
        except Exception as e:
            print(f"Error in clustering: {e}")
            return [{"cluster_id": 0, "name": "默认聚类", "contents": contents}]
    
    def _group_by_clusters(
        self, 
        contents: List[Dict], 
        cluster_labels: np.ndarray,
        n_clusters: int
    ) -> List[Dict]:
        cluster_groups = {}
        
        for i, label in enumerate(cluster_labels):
            if label not in cluster_groups:
                cluster_groups[label] = []
            cluster_groups[label].append(contents[i])
        
        result = []
        for cluster_id, cluster_contents in cluster_groups.items():
            cluster_name = self._generate_cluster_name(cluster_contents, cluster_id)
            result.append({
                "cluster_id": int(cluster_id),
                "name": cluster_name,
                "description": f"包含 {len(cluster_contents)} 篇内容",
                "contents": cluster_contents
            })
        
        return sorted(result, key=lambda x: x["cluster_id"])
    
    def _generate_cluster_name(self, contents: List[Dict], cluster_id: int) -> str:
        if not contents:
            return f"聚类 {cluster_id + 1}"
        
        titles = [c["title"][:20] for c in contents[:3]]
        
        if len(titles) == 1:
            return titles[0]
        elif len(titles) == 2:
            return f"{titles[0]} & {titles[1]}"
        else:
            return f"{titles[0]}, {titles[1]}..."
    
    def find_optimal_clusters(self, texts: List[str], max_clusters: int = 10) -> int:
        if len(texts) < 2:
            return 1
        
        tfidf_matrix = self.vectorizer.fit_transform(texts)
        
        inertias = []
        for k in range(1, min(max_clusters + 1, len(texts))):
            kmeans = KMeans(n_clusters=k, random_state=42)
            kmeans.fit(tfidf_matrix)
            inertias.append(kmeans.inertia_)
        
        if len(inertias) < 3:
            return max(1, len(texts) // 2)
        
        best_k = 2
        max_drop = 0
        for i in range(1, len(inertias) - 1):
            drop = (inertias[i-1] - inertias[i]) / max(inertias[i-1], 1)
            if drop > max_drop:
                max_drop = drop
                best_k = i + 1
        
        return best_k
