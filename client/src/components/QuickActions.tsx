import { useQuery } from "@tanstack/react-query";
import { sebiApi } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileCode, BarChart3, Stethoscope, Download } from "lucide-react";

interface QuickActionsProps {
  onDownloadFile: (type: "metadata" | "analysis") => void;
}

export default function QuickActions({ onDownloadFile }: QuickActionsProps) {
  const { data: healthData, refetch: refetchHealth } = useQuery({
    queryKey: ["/api/health"],
    queryFn: () => sebiApi.getHealth(),
    retry: false,
    refetchInterval: false,
  });

  return (
    <div className="space-y-6">
      {/* API Health Check */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">API Health</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
            <div className="flex items-center space-x-3">
              <div className="w-3 h-3 bg-emerald-500 rounded-full" />
              <span className="text-sm font-medium">API Status</span>
            </div>
            <span className="text-sm text-emerald-600">
              {healthData ? "Connected" : "Disconnected"}
            </span>
          </div>
          
          {healthData && (
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-slate-500">Version:</span> 
                <span className="ml-1">{healthData.version}</span>
              </div>
              <div>
                <span className="text-slate-500">LangSmith:</span> 
                <span className={`ml-1 ${healthData.langsmith_enabled ? "text-emerald-600" : "text-red-600"}`}>
                  {healthData.langsmith_enabled ? "Enabled" : "Disabled"}
                </span>
              </div>
            </div>
          )}
          
          <Button 
            variant="outline" 
            className="w-full"
            onClick={() => refetchHealth()}
          >
            <Stethoscope className="w-4 h-4 mr-2" />
            Run Health Check
          </Button>
        </CardContent>
      </Card>

      {/* File Downloads */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Download Results</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <Button 
            variant="outline"
            className="w-full flex items-center justify-between bg-blue-50 hover:bg-blue-100 text-blue-700 border-blue-200"
            onClick={() => onDownloadFile("metadata")}
          >
            <div className="flex items-center space-x-2">
              <FileCode className="w-4 h-4" />
              <span>Scraping Metadata</span>
            </div>
            <Download className="w-4 h-4" />
          </Button>
          
          <Button 
            variant="outline"
            className="w-full flex items-center justify-between bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border-emerald-200"
            onClick={() => onDownloadFile("analysis")}
          >
            <div className="flex items-center space-x-2">
              <BarChart3 className="w-4 h-4" />
              <span>Analysis Results</span>
            </div>
            <Download className="w-4 h-4" />
          </Button>
        </CardContent>
      </Card>

      {/* Quick Stats */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Session Statistics</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">0</div>
              <div className="text-sm text-slate-500">Total Workflows</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-emerald-600">0</div>
              <div className="text-sm text-slate-500">Documents Processed</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
