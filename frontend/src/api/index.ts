import axios from 'axios';
import { 
  Content, 
  Cluster, 
  Summary, 
  CreateContentRequest, 
  CreateClusterRequest,
  CreateSummaryRequest,
  PeriodicSummaryRequest
} from '../types';

const API_BASE = '/api';

export const api = {
  contents: {
    getAll: (skip = 0, limit = 100) => 
      axios.get<Content[]>(`${API_BASE}/contents/`, { params: { skip, limit } }),
    
    getById: (id: number) => 
      axios.get<Content>(`${API_BASE}/contents/${id}`),
    
    create: (data: CreateContentRequest) => 
      axios.post<Content>(`${API_BASE}/contents/`, data),
    
    parseUrl: (url: string) => 
      axios.post<Content>(`${API_BASE}/contents/parse-url`, { url }),
    
    update: (id: number, data: Partial<Content>) => 
      axios.put<Content>(`${API_BASE}/contents/${id}`, data),
    
    delete: (id: number) => 
      axios.delete(`${API_BASE}/contents/${id}`),
    
    generateSummary: (id: number) => 
      axios.post<Content>(`${API_BASE}/contents/${id}/generate-summary`),
  },
  
  clusters: {
    getAll: (skip = 0, limit = 100) => 
      axios.get<Cluster[]>(`${API_BASE}/clusters/`, { params: { skip, limit } }),
    
    getById: (id: number) => 
      axios.get<Cluster>(`${API_BASE}/clusters/${id}`),
    
    create: (data: CreateClusterRequest) => 
      axios.post<Cluster>(`${API_BASE}/clusters/`, data),
    
    update: (id: number, data: Partial<Cluster>) => 
      axios.put<Cluster>(`${API_BASE}/clusters/${id}`, data),
    
    delete: (id: number) => 
      axios.delete(`${API_BASE}/clusters/${id}`),
    
    runClustering: (nClusters = 5) => 
      axios.post<Cluster[]>(`${API_BASE}/clusters/run-clustering`, null, { params: { n_clusters: nClusters } }),
    
    addContent: (clusterId: number, contentId: number) => 
      axios.post(`${API_BASE}/clusters/${clusterId}/contents/${contentId}`),
    
    removeContent: (clusterId: number, contentId: number) => 
      axios.delete(`${API_BASE}/clusters/${clusterId}/contents/${contentId}`),
  },
  
  summaries: {
    getAll: (skip = 0, limit = 100, summaryType?: string) => 
      axios.get<Summary[]>(`${API_BASE}/summaries/`, { 
        params: { skip, limit, summary_type: summaryType } 
      }),
    
    getById: (id: number) => 
      axios.get<Summary>(`${API_BASE}/summaries/${id}`),
    
    create: (data: CreateSummaryRequest) => 
      axios.post<Summary>(`${API_BASE}/summaries/`, data),
    
    update: (id: number, data: Partial<Summary>) => 
      axios.put<Summary>(`${API_BASE}/summaries/${id}`, data),
    
    delete: (id: number) => 
      axios.delete(`${API_BASE}/summaries/${id}`),
    
    generatePeriodic: (data: PeriodicSummaryRequest) => 
      axios.post<Summary>(`${API_BASE}/summaries/generate-periodic`, data),
  },
};

export default api;
