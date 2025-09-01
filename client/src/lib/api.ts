import { apiRequest } from "./queryClient";
import type {
  TriggerWorkflowRequest,
  TaskStatus,
  ApiHealth,
  ScrapingMetadata,
  AnalysisResults,
  TaskList,
} from "@shared/schema";

// Direct connection to external SEBI API on port 8000
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  "https://etlab-projects.pwc.in/sebi-web-scraper-backend";

// Log API configuration for debugging
console.log("SEBI API Base URL:", API_BASE_URL);

// Check if external SEBI API is available
let isApiAvailable = true;
const checkApiAvailability = async () => {
  try {
    await fetch(`${API_BASE_URL}/`, {
      method: "GET",
      mode: "cors",
      credentials: "omit",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
    });
    isApiAvailable = true;
  } catch {
    isApiAvailable = false;
  }
};

export const sebiApi = {
  // Health check
  async getHealth(): Promise<ApiHealth> {
    const response = await apiRequest("GET", `${API_BASE_URL}/`);
    return response.json();
  },

  // Trigger workflow
  async triggerWorkflow(
    params: TriggerWorkflowRequest
  ): Promise<{
    task_id: string;
    status: string;
    message: string;
    started_at: string;
  }> {
    const response = await apiRequest(
      "POST",
      `${API_BASE_URL}/api/trigger-workflow`,
      params
    );
    return response.json();
  },

  // Get workflow status
  async getWorkflowStatus(taskId: string): Promise<TaskStatus> {
    const response = await apiRequest(
      "GET",
      `${API_BASE_URL}/api/workflow-status/${taskId}`
    );
    return response.json();
  },

  // Get scraping metadata
  async getScrapingMetadata(): Promise<{
    message: string;
    file_path: string;
    timestamp: string;
    data: ScrapingMetadata;
  }> {
    const response = await apiRequest(
      "GET",
      `${API_BASE_URL}/api/scraping-metadata`
    );
    return response.json();
  },

  // Get analysis results
  async getAnalysisResults(): Promise<{
    message: string;
    file_path: string;
    timestamp: string;
    data: AnalysisResults;
  }> {
    const response = await apiRequest(
      "GET",
      `${API_BASE_URL}/api/analysis-results`
    );
    return response.json();
  },

  // Download scraping metadata
  async downloadScrapingMetadata(): Promise<Blob> {
    const response = await apiRequest(
      "GET",
      `${API_BASE_URL}/api/download-scraping-metadata`
    );
    return response.blob();
  },

  // Download analysis results
  async downloadAnalysisResults(): Promise<Blob> {
    const response = await apiRequest(
      "GET",
      `${API_BASE_URL}/api/download-analysis-results`
    );
    return response.blob();
  },

  // List all tasks
  async listTasks(): Promise<TaskList> {
    const response = await apiRequest("GET", `${API_BASE_URL}/api/list-tasks`);
    return response.json();
  },

  // Clear completed tasks
  async clearCompletedTasks(): Promise<{
    message: string;
    remaining_tasks: number;
    timestamp: string;
  }> {
    const response = await apiRequest(
      "DELETE",
      `${API_BASE_URL}/api/clear-tasks`
    );
    return response.json();
  },
};
