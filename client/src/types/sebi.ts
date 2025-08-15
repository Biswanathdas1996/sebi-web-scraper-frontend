export interface WorkflowParams {
  pageNumbers: number[];
  downloadFolder: string;
  saveResults: boolean;
}

export interface TaskProgress {
  taskId: string;
  status: "initiated" | "running" | "completed" | "failed";
  progress?: number;
  workflowId?: string;
  startedAt?: string;
  completedAt?: string;
  duration?: string;
  pageNumbers?: number[];
  downloadFolder?: string;
  errors?: string[];
  results?: {
    scraping_summary?: {
      pages_processed: number;
      files_downloaded: number;
      links_found: number;
    };
    analysis_summary?: {
      documents_analyzed: number;
      successful_analyses: number;
      failed_analyses: number;
    };
  };
}

export interface DocumentDetail {
  filename: string;
  fileSize: string;
  pageCount: number;
  language: string;
  documentType: string;
  category: string;
  confidence: string;
  processingTime: string;
  contentSummary: string;
  keyTopics: string[];
}

export interface SessionStats {
  totalWorkflows: number;
  documentsProcessed: number;
}
