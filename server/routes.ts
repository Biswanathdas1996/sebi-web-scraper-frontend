import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";

// Mock data for SEBI API demonstration
const mockTasks = new Map();
let taskIdCounter = 1;

const generateTaskId = () => `task_${Date.now()}_${taskIdCounter++}`;

const sampleScrapingData = {
  workflow_id: "sebi_workflow_20250815_103000",
  timestamp: new Date().toISOString(),
  pages_processed: [1, 2],
  total_links: 50,
  total_downloaded_files: 45,
  successful_downloads: 45,
  failed_downloads: 5,
  download_folder: "test_enhanced_metadata",
  scraping_details: [
    {
      page_number: 1,
      url: "https://www.sebi.gov.in/web/sebi/reports-and-statistics/reports/annual-reports?pageno=1",
      links_found: 25,
      links_downloaded: 23,
      failed_links: 2,
      processing_time: "0:02:30.456789"
    }
  ],
  files: [
    {
      filename: "page_1_1_Annual_Report_2023.pdf",
      original_url: "https://www.sebi.gov.in/reports/annual-reports/2023.pdf",
      file_size: 2048576,
      download_status: "success"
    },
    {
      filename: "page_1_2_Regulatory_Guide_2023.pdf", 
      original_url: "https://www.sebi.gov.in/guides/regulatory-guide-2023.pdf",
      file_size: 1536000,
      download_status: "success"
    }
  ]
};

const sampleAnalysisData = {
  workflow_id: "sebi_workflow_20250815_103000",
  analysis_timestamp: new Date().toISOString(),
  total_documents: 45,
  successfully_analyzed: 41,
  failed_analysis: 2,
  processing_summary: {
    total_processing_time: "0:08:45.123456",
    average_time_per_document: "0:00:12.345678"
  },
  documents: [
    {
      filename: "page_1_1_Annual_Report_2023.pdf",
      file_path: "test_enhanced_metadata/page_1_1_Annual_Report_2023.pdf", 
      analysis_status: "success",
      processing_time: "0:00:15.123456",
      content_summary: "This document contains SEBI's annual report for 2023, covering regulatory activities, market oversight, and policy changes.",
      key_topics: ["Market Regulation", "Investor Protection", "Corporate Governance"],
      document_type: "Annual Report",
      page_count: 150,
      language: "English",
      classification: {
        category: "regulatory_report",
        subcategory: "annual_report", 
        confidence_score: 0.95
      },
      metadata: {
        author: "Securities and Exchange Board of India",
        creation_date: "2023-12-31",
        file_size: 2048576,
        pdf_version: "1.7"
      }
    }
  ],
  failed_documents: [
    {
      filename: "corrupted_file.pdf",
      error: "PDF parsing failed: File appears to be corrupted",
      error_type: "parsing_error"
    }
  ],
  analysis_statistics: {
    document_types: {
      "Annual Report": 12,
      "Regulatory Guide": 8,
      "Circular": 15,
      "Press Release": 8
    },
    categories: {
      "regulatory_report": 20,
      "investor_protection": 15,
      "market_regulation": 8
    }
  }
};

export async function registerRoutes(app: Express): Promise<Server> {
  // Health check endpoint - only respond to JSON requests at root
  app.get("/", (req, res, next) => {
    // Check if this is an API request (accepts JSON or has specific headers)
    const acceptsJson = req.accepts('json') && !req.accepts('html');
    const isApiRequest = acceptsJson || req.headers['content-type']?.includes('application/json');
    
    if (isApiRequest) {
      res.json({
        message: "SEBI Document Processing API is running",
        version: "1.0.0",
        langsmith_enabled: false,
        timestamp: new Date().toISOString()
      });
    } else {
      // Let the static file handler serve the React app
      next();
    }
  });

  // Trigger workflow endpoint
  app.post("/api/trigger-workflow", (req, res) => {
    const { page_numbers, download_folder, save_results = true } = req.body;
    
    const taskId = generateTaskId();
    const task = {
      task_id: taskId,
      status: "initiated",
      started_at: new Date().toISOString(),
      page_numbers: page_numbers || [1],
      download_folder: download_folder || "test_enhanced_metadata", 
      workflow_id: `sebi_workflow_${Date.now()}`
    };
    
    mockTasks.set(taskId, task);
    
    // Simulate task progression
    setTimeout(() => {
      const currentTask = mockTasks.get(taskId);
      if (currentTask) {
        currentTask.status = "running";
        mockTasks.set(taskId, currentTask);
      }
    }, 2000);
    
    setTimeout(() => {
      const currentTask = mockTasks.get(taskId);
      if (currentTask) {
        currentTask.status = "completed";
        currentTask.completed_at = new Date().toISOString();
        currentTask.duration = "0:05:30.123456";
        currentTask.final_status = "SUCCESS";
        currentTask.errors = [];
        currentTask.results = {
          scraping_summary: {
            pages_processed: 2,
            files_downloaded: 50,
            links_found: 50
          },
          processing_summary: {
            files_processed: 45,
            total_files: 50
          },
          analysis_summary: {
            documents_analyzed: 45,
            successful_analyses: 43,
            failed_analyses: 2
          }
        };
        mockTasks.set(taskId, currentTask);
      }
    }, 10000);

    res.json({
      task_id: taskId,
      status: "initiated",
      message: "Workflow has been initiated and is running in the background",
      started_at: task.started_at
    });
  });

  // Get workflow status
  app.get("/api/workflow-status/:taskId", (req, res) => {
    const { taskId } = req.params;
    const task = mockTasks.get(taskId);
    
    if (!task) {
      return res.status(404).json({ detail: "Task not found" });
    }
    
    res.json(task);
  });

  // Get scraping metadata
  app.get("/api/scraping-metadata", (req, res) => {
    res.json({
      message: "Scraping metadata retrieved successfully",
      file_path: "output/scraping_metadata.json",
      timestamp: new Date().toISOString(),
      data: sampleScrapingData
    });
  });

  // Get analysis results
  app.get("/api/analysis-results", (req, res) => {
    res.json({
      message: "Analysis results retrieved successfully", 
      file_path: "output/sebi_document_analysis_results.json",
      timestamp: new Date().toISOString(),
      data: sampleAnalysisData
    });
  });

  // Download scraping metadata
  app.get("/api/download-scraping-metadata", (req, res) => {
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', 'attachment; filename="scraping_metadata.json"');
    res.json(sampleScrapingData);
  });

  // Download analysis results
  app.get("/api/download-analysis-results", (req, res) => {
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', 'attachment; filename="sebi_document_analysis_results.json"');
    res.json(sampleAnalysisData);
  });

  // List all tasks
  app.get("/api/list-tasks", (req, res) => {
    const tasks = Array.from(mockTasks.values());
    res.json({
      message: `Found ${tasks.length} tasks`,
      timestamp: new Date().toISOString(),
      tasks: tasks
    });
  });

  // Clear completed tasks
  app.delete("/api/clear-tasks", (req, res) => {
    const allTasks = Array.from(mockTasks.values());
    const completedTasks = allTasks.filter(task => 
      task.status === "completed" || task.status === "failed"
    );
    
    completedTasks.forEach(task => mockTasks.delete(task.task_id));
    
    res.json({
      message: `Cleared ${completedTasks.length} completed/failed tasks`,
      remaining_tasks: mockTasks.size,
      timestamp: new Date().toISOString()
    });
  });

  const httpServer = createServer(app);
  return httpServer;
}
