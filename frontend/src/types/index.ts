export type SourceType = 'text' | 'url';

export type SummaryType = 'manual' | 'auto' | 'weekly' | 'monthly';

export type Priority = 'low' | 'medium' | 'high' | 'urgent';

export type SummaryStyle = 'comprehensive' | 'concise' | 'bullet';

export type AnalysisType = 'fact_summary' | 'trend_analysis' | 'perspective_comparison';

export type ModelProvider = 'openai' | 'azure' | 'anthropic' | 'deepseek' | 'qwen' | 'ernie' | 'custom';

export interface Tag {
  id: number;
  name: string;
  color: string;
  description?: string;
  usage_count: number;
  created_at: string;
  updated_at?: string;
}

export interface Content {
  id: number;
  title: string;
  content: string;
  source_type: SourceType;
  source_url?: string;
  summary?: string;
  is_favorite: boolean;
  priority: Priority;
  read_count: number;
  tags: Tag[];
  created_at: string;
  updated_at?: string;
}

export interface Cluster {
  id: number;
  name: string;
  description?: string;
  created_at: string;
  updated_at?: string;
  contents?: Content[];
}

export interface Summary {
  id: number;
  title: string;
  content: string;
  summary_type: SummaryType;
  start_date?: string;
  end_date?: string;
  cluster_id?: number;
  created_at: string;
  updated_at?: string;
}

export interface Statistics {
  total_count: number;
  favorite_count: number;
  url_count: number;
  text_count: number;
  summary_count: number;
  without_summary_count: number;
}

export interface CreateContentRequest {
  title: string;
  content: string;
  source_type: SourceType;
  source_url?: string;
  priority?: Priority;
  tag_ids?: number[];
}

export interface CreateClusterRequest {
  name: string;
  description?: string;
}

export interface CreateSummaryRequest {
  title: string;
  content: string;
  summary_type: SummaryType;
  start_date?: string;
  end_date?: string;
  cluster_id?: number;
}

export interface PeriodicSummaryRequest {
  summary_type: SummaryType;
  start_date?: string;
  end_date?: string;
  cluster_id?: number;
}

export interface CreateTagRequest {
  name: string;
  color?: string;
  description?: string;
}

export interface UpdateTagRequest {
  name?: string;
  color?: string;
  description?: string;
}

export interface ContentTagUpdate {
  tag_ids: number[];
}

export interface BatchOperationRequest {
  content_ids: number[];
  operation: 'favorite' | 'unfavorite' | 'delete' | 'generate_summary' | 'add_tags' | 'remove_tags';
  tag_ids?: number[];
}

export interface SearchParams {
  keyword?: string;
  source_type?: SourceType;
  is_favorite?: boolean;
  priority?: Priority;
  tag_ids?: number[];
  has_summary?: boolean;
  skip?: number;
  limit?: number;
}

export interface SearchResult {
  id: number;
  title: string;
  summary?: string;
  source_url: string;
  source: string;
  published_at?: string;
  relevance_score: number;
}

export interface SearchResponse {
  keyword: string;
  total_results: number;
  results: SearchResult[];
  search_time_ms: number;
}

export interface KeywordSummaryResponse {
  keyword: string;
  summary: string;
  key_points: string[];
  source_count: number;
  sources_used: string[];
}

export interface SearchAndSummarizeResponse {
  keyword: string;
  search_results: SearchResult[];
  summary: string;
  key_points: string[];
  sources_used: string[];
  metrics: {
    search_time_ms: number;
    summary_time_ms: number;
    total_time_ms: number;
    results_count: number;
  };
}

export interface WebContentDetail {
  url: string;
  title: string;
  content: string;
  cleaned_content: string;
  word_count: number;
  source_url: string;
}

export interface ModelConfigResponse {
  provider: string;
  api_key_configured: boolean;
  api_base_configured: boolean;
  model_name: string;
  api_version: string | null;
  max_tokens: number;
  temperature: number;
}

export interface ModelConfigUpdate {
  provider?: ModelProvider;
  api_key?: string;
  api_base?: string;
  model_name?: string;
  api_version?: string;
  max_tokens?: number;
  temperature?: number;
}

export interface TestConnectionRequest {
  provider?: ModelProvider;
  api_key?: string;
  api_base?: string;
  model_name?: string;
  api_version?: string;
}

export interface TestConnectionResponse {
  success: boolean;
  message: string;
  model_info?: Record<string, unknown>;
}

export interface ModelProviderInfo {
  value: string;
  label: string;
  description: string;
  required_fields: string[];
  optional_fields: string[];
  default_model: string;
  popular_models: string[];
}

export interface AnalysisTypeInfo {
  type: AnalysisType;
  label: string;
  description: string;
  enabled: boolean;
}

export interface AnalysisTypesResponse {
  analysis_types: AnalysisTypeInfo[];
}

export interface TrendItem {
  trend_name: string;
  description: string;
  confidence: number;
}

export interface TimelineEvent {
  time: string;
  event: string;
  impact: string;
}

export interface PerspectiveItem {
  source: string;
  stance: string;
  key_points: string[];
  evidence_strength: string;
}

export interface ContestedArea {
  topic: string;
  perspectives: string[];
}

export interface StanceDistribution {
  support: number;
  oppose: number;
  neutral: number;
  total: number;
}

export interface FactSummaryResult {
  summary: string;
  key_points: string[];
  confidence: number;
  main_themes: string[];
  facts: Array<Record<string, unknown>>;
  uncertainties: string[];
}

export interface TrendAnalysisResult {
  summary: string;
  key_trends: TrendItem[];
  timeline: TimelineEvent[];
  emerging_signals: string[];
  future_outlook: Record<string, string>;
  confidence: number;
}

export interface PerspectiveComparisonResult {
  summary: string;
  perspectives: PerspectiveItem[];
  consensus_areas: string[];
  contested_areas: ContestedArea[];
  stance_distribution: StanceDistribution;
  neutral_assessment: string;
  confidence: number;
}

export interface UnifiedAnalysisResponse {
  keyword: string;
  analysis_type: AnalysisType;
  summary: string;
  key_points: string[];
  source_count: number;
  sources_used: string[];
  confidence: number;
  fact_summary?: FactSummaryResult;
  trend_analysis?: TrendAnalysisResult;
  perspective_comparison?: PerspectiveComparisonResult;
  metrics?: {
    search_time_ms: number;
    analysis_time_ms: number;
    total_time_ms: number;
    results_count: number;
  };
  search_results: SearchResult[];
}
