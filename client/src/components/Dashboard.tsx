import { useState, useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";
import { sebiApi } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import WorkflowTrigger from "./WorkflowTrigger";
import ActiveTasks from "./ActiveTasks";
import ApiHealth from "./ApiHealth";
import QuickActions from "./QuickActions";
import ScrapingResults from "./ScrapingResults";
import AnalysisResults from "./AnalysisResults";
import DocumentModal from "./DocumentModal";
import { Button } from "@/components/ui/button";
import { FileText, BookOpen, BarChart3, Cpu, Activity, Sparkles } from "lucide-react";
import type { DocumentDetail } from "@/types/sebi";

export default function Dashboard() {
  const [selectedDocument, setSelectedDocument] = useState<DocumentDetail | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Auto-refresh disabled to prevent API errors when external service unavailable
  // Users can manually refresh using the refresh button

  const handleViewDocument = (document: DocumentDetail) => {
    setSelectedDocument(document);
    setIsModalOpen(true);
  };

  const handleWorkflowSuccess = (taskId: string) => {
    toast({
      title: "Workflow Started",
      description: `Workflow has been initiated with task ID: ${taskId}`,
    });
    queryClient.invalidateQueries({ queryKey: ["/api/list-tasks"] });
  };

  const handleDownloadFile = async (type: "metadata" | "analysis") => {
    try {
      let blob: Blob;
      let filename: string;

      if (type === "metadata") {
        blob = await sebiApi.downloadScrapingMetadata();
        filename = "scraping_metadata.json";
      } else {
        blob = await sebiApi.downloadAnalysisResults();
        filename = "sebi_document_analysis_results.json";
      }

      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      toast({
        title: "Download Started",
        description: `${filename} download has been initiated.`,
      });
    } catch (error) {
      toast({
        title: "Download Failed",
        description: `Failed to download ${type} file. Please try again.`,
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <div className="relative overflow-hidden bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-slate-900 dark:via-slate-800 dark:to-purple-950">
        <div className="absolute inset-0">
          <div className="absolute top-20 left-10 w-72 h-72 bg-blue-400 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-blob" />
          <div className="absolute top-40 right-10 w-72 h-72 bg-purple-400 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-blob animation-delay-2000" />
          <div className="absolute -bottom-8 left-20 w-72 h-72 bg-pink-400 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-blob animation-delay-4000" />
        </div>
        
        <div className="relative max-w-7xl mx-auto px-6 py-12">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold text-slate-800 dark:text-white mb-2">SEBI Document Processing</h1>
              <p className="text-slate-600 dark:text-slate-400">AI-Powered Document Analysis & Workflow Management</p>
            </div>
            <ApiHealth />
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Agent Status Card */}
        <div className="mb-8 p-6 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl shadow-xl text-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-white/20 rounded-xl backdrop-blur">
                <Cpu className="w-8 h-8" />
              </div>
              <div>
                <h2 className="text-2xl font-bold">AI Agent Status</h2>
                <p className="text-blue-100 flex items-center mt-1">
                  <Activity className="w-4 h-4 mr-2 animate-pulse" />
                  Actively monitoring and processing documents
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Sparkles className="w-6 h-6 animate-pulse" />
              <span className="text-sm font-medium">Neural Network Active</span>
            </div>
          </div>
        </div>

        {/* Workflow Trigger */}
        <WorkflowTrigger onSuccess={handleWorkflowSuccess} />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Active Tasks */}
          <ActiveTasks onViewDocument={handleViewDocument} />
          
          {/* Quick Actions */}
          <QuickActions onDownloadFile={handleDownloadFile} />
        </div>

        {/* Results Section */}
        <div className="mt-8 space-y-8">
          <ScrapingResults />
          <AnalysisResults onViewDocument={handleViewDocument} />
        </div>
      </div>

      {/* Document Modal */}
      <DocumentModal
        document={selectedDocument}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
}
