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
import { FileText, BookOpen, BarChart3 } from "lucide-react";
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
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-6 py-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                <FileText className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-semibold text-slate-800">SEBI Document Processing</h1>
                <p className="text-sm text-slate-500">API Dashboard & Workflow Manager</p>
              </div>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <Link href="/analysis-results">
              <Button variant="outline" size="sm">
                <BarChart3 className="w-4 h-4 mr-2" />
                Analysis Results
              </Button>
            </Link>
            <Link href="/documentation">
              <Button variant="outline" size="sm">
                <BookOpen className="w-4 h-4 mr-2" />
                Documentation
              </Button>
            </Link>
            <ApiHealth />
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-8">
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
