import { z } from "zod";

// Workflow trigger request schema
export const triggerWorkflowSchema = z.object({
  page_numbers: z.array(z.number().positive()).optional(),
  download_folder: z.string().optional(),
  save_results: z.boolean().optional().default(true),
});

// Task status response schema
export const taskStatusSchema = z.object({
  task_id: z.string(),
  status: z.enum(["initiated", "running", "completed", "failed"]),
  workflow_id: z.string().optional(),
  duration: z.string().optional(),
  final_status: z.enum(["SUCCESS", "COMPLETED_WITH_ERRORS", "FAILED"]).optional(),
  errors: z.array(z.string()).optional(),
  started_at: z.string().optional(),
  completed_at: z.string().optional(),
  page_numbers: z.array(z.number()).optional(),
  download_folder: z.string().optional(),
  results: z.object({
    scraping_summary: z.object({
      pages_processed: z.number(),
      files_downloaded: z.number(),
      links_found: z.number(),
    }).optional(),
    processing_summary: z.object({
      files_processed: z.number(),
      total_files: z.number(),
    }).optional(),
    analysis_summary: z.object({
      documents_analyzed: z.number(),
      successful_analyses: z.number(),
      failed_analyses: z.number(),
    }).optional(),
  }).optional(),
});

// API health response schema
export const apiHealthSchema = z.object({
  message: z.string(),
  version: z.string(),
  langsmith_enabled: z.boolean(),
  timestamp: z.string(),
});

// Scraping metadata schema
export const scrapingMetadataSchema = z.object({
  workflow_id: z.string(),
  timestamp: z.string(),
  pages_processed: z.array(z.number()),
  total_links: z.number(),
  total_downloaded_files: z.number(),
  successful_downloads: z.number(),
  failed_downloads: z.number(),
  download_folder: z.string(),
  scraping_details: z.array(z.object({
    page_number: z.number(),
    url: z.string(),
    links_found: z.number(),
    links_downloaded: z.number(),
    failed_links: z.number(),
    processing_time: z.string(),
  })),
  files: z.array(z.object({
    filename: z.string(),
    original_url: z.string(),
    file_size: z.number(),
    download_status: z.string(),
  })),
});

// Analysis results schema
export const analysisResultsSchema = z.object({
  workflow_id: z.string(),
  analysis_timestamp: z.string(),
  total_documents: z.number(),
  successfully_analyzed: z.number(),
  failed_analysis: z.number(),
  processing_summary: z.object({
    total_processing_time: z.string(),
    average_time_per_document: z.string(),
  }),
  documents: z.array(z.object({
    filename: z.string(),
    file_path: z.string(),
    analysis_status: z.string(),
    processing_time: z.string(),
    content_summary: z.string(),
    key_topics: z.array(z.string()),
    document_type: z.string(),
    publication_year: z.string(),
    page_count: z.number(),
    language: z.string(),
    classification: z.object({
      category: z.string(),
      subcategory: z.string(),
      confidence_score: z.number(),
    }),
    metadata: z.object({
      author: z.string(),
      creation_date: z.string(),
      file_size: z.number(),
      pdf_version: z.string(),
    }),
  })),
  failed_documents: z.array(z.object({
    filename: z.string(),
    error: z.string(),
    error_type: z.string(),
  })),
  analysis_statistics: z.object({
    document_types: z.record(z.number()),
    categories: z.record(z.number()),
  }),
});

// Task list response schema
export const taskListSchema = z.object({
  message: z.string(),
  timestamp: z.string(),
  tasks: z.array(taskStatusSchema),
});

export type TriggerWorkflowRequest = z.infer<typeof triggerWorkflowSchema>;
export type TaskStatus = z.infer<typeof taskStatusSchema>;
export type ApiHealth = z.infer<typeof apiHealthSchema>;
export type ScrapingMetadata = z.infer<typeof scrapingMetadataSchema>;
export type AnalysisResults = z.infer<typeof analysisResultsSchema>;
// Wrapper schemas for API responses
export const scrapingMetadataResponseSchema = z.object({
  message: z.string(),
  file_path: z.string(),
  timestamp: z.string(),
  data: scrapingMetadataSchema,
});

export const analysisResultsResponseSchema = z.object({
  message: z.string(),
  file_path: z.string(),
  timestamp: z.string(),
  data: analysisResultsSchema,
});

export type TaskList = z.infer<typeof taskListSchema>;
export type ScrapingMetadataResponse = z.infer<typeof scrapingMetadataResponseSchema>;
export type AnalysisResultsResponse = z.infer<typeof analysisResultsResponseSchema>;
