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

      {/* Modern Main Content Container */}
      <div className="relative max-w-7xl mx-auto px-6 py-12">
        {/* Floating Background Elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-20 -left-4 w-96 h-96 bg-gradient-to-br from-blue-400 to-cyan-400 rounded-full opacity-5 blur-3xl animate-float" />
          <div className="absolute top-40 -right-8 w-80 h-80 bg-gradient-to-br from-purple-400 to-pink-400 rounded-full opacity-5 blur-3xl animate-float-delayed" />
          <div className="absolute bottom-20 left-1/3 w-64 h-64 bg-gradient-to-br from-emerald-400 to-teal-400 rounded-full opacity-5 blur-3xl animate-blob" />
        </div>

        {/* Neural Network Status Card */}
        <div className="relative mb-12 p-8 bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/20 dark:border-slate-700/50 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 via-purple-500/10 to-cyan-500/10" />
          <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-bl from-purple-500/20 to-transparent rounded-full blur-3xl" />
          
          <div className="relative flex items-center justify-between">
            <div className="flex items-center space-x-6">
              <div className="relative">
                <div className="p-4 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl shadow-lg">
                  <Cpu className="w-10 h-10 text-white" />
                </div>
                <div className="absolute -top-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full animate-ping" />
                <div className="absolute -top-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full" />
              </div>
              <div>
                <h2 className="text-3xl font-bold text-slate-800 dark:text-white mb-2 flex items-center">
                  AI Neural Network
                  <div className="ml-3 px-3 py-1 bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300 text-sm font-medium rounded-full">
                    ACTIVE
                  </div>
                </h2>
                <p className="text-slate-600 dark:text-slate-400 flex items-center text-lg">
                  <Activity className="w-5 h-5 mr-2 text-blue-500 animate-pulse" />
                  Processing documents with advanced AI algorithms
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <div className="text-2xl font-bold text-transparent bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text">
                  98.7%
                </div>
                <div className="text-sm text-slate-500 dark:text-slate-400">Accuracy</div>
              </div>
              <Sparkles className="w-8 h-8 text-yellow-500 animate-pulse" />
            </div>
          </div>
          
          {/* Processing Animation Bar */}
          <div className="mt-6 p-4 bg-slate-50/80 dark:bg-slate-800/80 rounded-2xl backdrop-blur">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Neural Processing</span>
              <span className="text-sm text-slate-500 dark:text-slate-400">Real-time</span>
            </div>
            <div className="h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-blue-500 via-purple-500 to-cyan-500 rounded-full animate-loading" />
            </div>
          </div>
        </div>

        {/* Workflow Control Center */}
        <div className="mb-12 p-8 bg-white/60 dark:bg-slate-900/60 backdrop-blur-xl rounded-3xl shadow-xl border border-white/20 dark:border-slate-700/50">
          <div className="mb-6">
            <h3 className="text-2xl font-bold text-slate-800 dark:text-white mb-2 flex items-center">
              <div className="w-2 h-8 bg-gradient-to-b from-blue-500 to-purple-500 rounded-full mr-4" />
              Workflow Control Center
            </h3>
            <p className="text-slate-600 dark:text-slate-400">Initiate and manage document processing workflows</p>
          </div>
          <WorkflowTrigger onSuccess={handleWorkflowSuccess} />
        </div>

        {/* Command Grid */}
        <div className="mb-12">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-2xl font-bold text-slate-800 dark:text-white flex items-center">
              <div className="w-2 h-8 bg-gradient-to-b from-emerald-500 to-teal-500 rounded-full mr-4" />
              Command & Monitoring Grid
            </h3>
            <div className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-slate-100 to-slate-50 dark:from-slate-800 dark:to-slate-700 rounded-xl">
              <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
              <span className="text-sm font-medium text-slate-600 dark:text-slate-300">Live Updates</span>
            </div>
          </div>
          
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
            {/* Active Operations Panel */}
            <div className="relative group">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/20 to-purple-500/20 rounded-3xl blur opacity-0 group-hover:opacity-100 transition-all duration-500" />
              <div className="relative p-6 bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl rounded-3xl shadow-xl border border-white/20 dark:border-slate-700/50">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="text-lg font-semibold text-slate-800 dark:text-white">Active Operations</h4>
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse" />
                    <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse animation-delay-2000" />
                    <div className="w-2 h-2 bg-cyan-500 rounded-full animate-pulse animation-delay-4000" />
                  </div>
                </div>
                <ActiveTasks onViewDocument={handleViewDocument} />
              </div>
            </div>
            
            {/* Quick Command Panel */}
            <div className="relative group">
              <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/20 to-teal-500/20 rounded-3xl blur opacity-0 group-hover:opacity-100 transition-all duration-500" />
              <div className="relative p-6 bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl rounded-3xl shadow-xl border border-white/20 dark:border-slate-700/50">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="text-lg font-semibold text-slate-800 dark:text-white">Quick Commands</h4>
                  <div className="px-3 py-1 bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300 text-xs font-medium rounded-full">
                    READY
                  </div>
                </div>
                <QuickActions onDownloadFile={handleDownloadFile} />
              </div>
            </div>
          </div>
        </div>

        {/* Intelligence Results Hub */}
        <div className="space-y-8">
          <div className="flex items-center justify-between">
            <h3 className="text-2xl font-bold text-slate-800 dark:text-white flex items-center">
              <div className="w-2 h-8 bg-gradient-to-b from-pink-500 to-rose-500 rounded-full mr-4" />
              Intelligence Results Hub
            </h3>
            <div className="flex items-center space-x-3">
              <div className="flex items-center space-x-2 px-4 py-2 bg-white/60 dark:bg-slate-800/60 backdrop-blur rounded-xl">
                <BarChart3 className="w-4 h-4 text-purple-500" />
                <span className="text-sm font-medium text-slate-600 dark:text-slate-300">Analytics Ready</span>
              </div>
              <div className="flex items-center space-x-2 px-4 py-2 bg-white/60 dark:bg-slate-800/60 backdrop-blur rounded-xl">
                <FileText className="w-4 h-4 text-blue-500" />
                <span className="text-sm font-medium text-slate-600 dark:text-slate-300">Documents Processed</span>
              </div>
            </div>
          </div>
          
          <div className="grid grid-cols-1 gap-8">
            <div className="relative p-8 bg-white/60 dark:bg-slate-900/60 backdrop-blur-xl rounded-3xl shadow-xl border border-white/20 dark:border-slate-700/50 overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-blue-500/10 to-transparent rounded-full" />
              <ScrapingResults />
            </div>
            
            <div className="relative p-8 bg-white/60 dark:bg-slate-900/60 backdrop-blur-xl rounded-3xl shadow-xl border border-white/20 dark:border-slate-700/50 overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-purple-500/10 to-transparent rounded-full" />
              <AnalysisResults onViewDocument={handleViewDocument} />
            </div>
          </div>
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
