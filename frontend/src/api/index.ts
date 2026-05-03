import axios from 'axios';
import { 
  Content, 
  Cluster, 
  Summary, 
  Tag,
  Statistics,
  CreateContentRequest, 
  CreateClusterRequest,
  CreateSummaryRequest,
  CreateTagRequest,
  UpdateTagRequest,
  ContentTagUpdate,
  PeriodicSummaryRequest,
  BatchOperationRequest,
  SearchParams,
  SummaryStyle,
  AnalysisType,
  AnalysisTypesResponse,
  UnifiedAnalysisResponse,
  SearchResult,
  ModelConfigResponse,
  ModelConfigUpdate,
  TestConnectionRequest,
  TestConnectionResponse,
  ModelProviderInfo
} from '../types';

const API_BASE = '/api';

export const api = {
  contents: {
    getAll: (skip = 0, limit = 100) => 
      axios.get<Content[]>(`${API_BASE}/contents/`, { params: { skip, limit } }),
    
    getById: (id: number) => 
      axios.get<Content>(`${API_BASE}/contents/${id}`),
    
    search: (params: SearchParams) => 
      axios.get<Content[]>(`${API_BASE}/contents/search`, { params }),
    
    getFavorites: (skip = 0, limit = 100) => 
      axios.get<Content[]>(`${API_BASE}/contents/favorites`, { params: { skip, limit } }),
    
    getStatistics: () => 
      axios.get<Statistics>(`${API_BASE}/contents/statistics`),
    
    create: (data: CreateContentRequest) => 
      axios.post<Content>(`${API_BASE}/contents/`, data),
    
    parseUrl: (url: string) => 
      axios.post<Content>(`${API_BASE}/contents/parse-url`, { url }),
    
    update: (id: number, data: Partial<Content>) => 
      axios.put<Content>(`${API_BASE}/contents/${id}`, data),
    
    delete: (id: number) => 
      axios.delete(`${API_BASE}/contents/${id}`),
    
    toggleFavorite: (id: number) => 
      axios.post<Content>(`${API_BASE}/contents/${id}/toggle-favorite`),
    
    generateSummary: (id: number) => 
      axios.post<Content>(`${API_BASE}/contents/${id}/generate-summary`),
    
    batchOperation: (data: BatchOperationRequest) => 
      axios.post(`${API_BASE}/contents/batch-operation`, data),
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
  
  tags: {
    getAll: (skip = 0, limit = 100) => 
      axios.get<Tag[]>(`${API_BASE}/tags/`, { params: { skip, limit } }),
    
    getById: (id: number) => 
      axios.get<Tag>(`${API_BASE}/tags/${id}`),
    
    getPopular: (limit = 20) => 
      axios.get<Tag[]>(`${API_BASE}/tags/popular`, { params: { limit } }),
    
    search: (keyword: string) => 
      axios.get<Tag[]>(`${API_BASE}/tags/search`, { params: { keyword } }),
    
    create: (data: CreateTagRequest) => 
      axios.post<Tag>(`${API_BASE}/tags/`, data),
    
    update: (id: number, data: UpdateTagRequest) => 
      axios.put<Tag>(`${API_BASE}/tags/${id}`, data),
    
    delete: (id: number) => 
      axios.delete(`${API_BASE}/tags/${id}`),
    
    getByContentId: (contentId: number) => 
      axios.get<Tag[]>(`${API_BASE}/tags/content/${contentId}`),
    
    updateContentTags: (contentId: number, tagIds: number[]) => 
      axios.put<Tag[]>(`${API_BASE}/tags/content/${contentId}`, { tag_ids: tagIds }),
    
    addToContent: (tagId: number, contentId: number) => 
      axios.post(`${API_BASE}/tags/${tagId}/contents/${contentId}`),
    
    removeFromContent: (tagId: number, contentId: number) => 
      axios.delete(`${API_BASE}/tags/${tagId}/contents/${contentId}`),
  },
  
  search: {
    quickSearch: (keyword: string, maxResults = 5) => 
      axios.get(`${API_BASE}/search/quick`, { 
        params: { keyword, max_results: maxResults } 
      }),
    
    search: (keyword: string, maxResults = 5, includeContent = false) => 
      axios.post(`${API_BASE}/search/`, { 
        keyword, 
        max_results: maxResults, 
        include_content: includeContent 
      }),
    
    summarize: (keyword: string, maxResults = 5, summaryStyle: SummaryStyle = 'comprehensive') => 
      axios.post(`${API_BASE}/search/summarize`, { 
        keyword, 
        max_results: maxResults, 
        summary_style: summaryStyle 
      }),
    
    searchAndSummarize: (keyword: string, maxResults = 5, summaryStyle: SummaryStyle = 'comprehensive') => 
      axios.post(`${API_BASE}/search/search-and-summarize`, null, { 
        params: { 
          keyword, 
          max_results: maxResults, 
          summary_style: summaryStyle 
        } 
      }),

    getAnalysisTypes: () => 
      axios.get<AnalysisTypesResponse>(`${API_BASE}/search/analysis-types`),
    
    analyze: (
      keyword: string, 
      maxResults: number = 5, 
      summaryStyle: SummaryStyle = 'comprehensive',
      analysisType: AnalysisType = 'fact_summary'
    ) => 
      axios.post<UnifiedAnalysisResponse>(`${API_BASE}/search/analyze`, { 
        keyword, 
        max_results: maxResults, 
        summary_style: summaryStyle,
        analysis_type: analysisType
      }),
    
    analyzeWithResults: (
      keyword: string,
      searchResults: SearchResult[],
      summaryStyle: SummaryStyle = 'comprehensive',
      analysisType: AnalysisType = 'fact_summary'
    ) => 
      axios.post<UnifiedAnalysisResponse>(`${API_BASE}/search/analyze-with-results`, { 
        keyword, 
        summary_style: summaryStyle,
        analysis_type: analysisType,
        search_results: searchResults
      }),
  },
  
  config: {
    getModelConfig: () => 
      axios.get<ModelConfigResponse>(`${API_BASE}/config/model`),
    
    updateModelConfig: (data: ModelConfigUpdate) => 
      axios.put<ModelConfigResponse>(`${API_BASE}/config/model`, data),
    
    resetModelConfig: () => 
      axios.delete(`${API_BASE}/config/model`),
    
    testConnection: (data: TestConnectionRequest) => 
      axios.post<TestConnectionResponse>(`${API_BASE}/config/model/test`, data),
    
    getProviders: () => 
      axios.get<{ providers: ModelProviderInfo[] }>(`${API_BASE}/config/model/providers`),
  },
};

export default api;



