export type SourceType = 'text' | 'url';

export type SummaryType = 'manual' | 'auto' | 'weekly' | 'monthly';

export interface Content {
  id: number;
  title: string;
  content: string;
  source_type: SourceType;
  source_url?: string;
  summary?: string;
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

export interface CreateContentRequest {
  title: string;
  content: string;
  source_type: SourceType;
  source_url?: string;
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
