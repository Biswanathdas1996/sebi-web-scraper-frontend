import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { sebiApi } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { RefreshCw, Trash2, Eye, Download, Inbox, Loader2 } from "lucide-react";
import type { DocumentDetail } from "@/types/sebi";

interface ActiveTasksProps {
  onViewDocument: (document: DocumentDetail) => void;
}

export default function ActiveTasks({ onViewDocument }: ActiveTasksProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: tasksData, isLoading } = useQuery({
    queryKey: ["/api/list-tasks"],
    queryFn: () => sebiApi.listTasks(),
  });

  const clearTasksMutation = useMutation({
    mutationFn: () => sebiApi.clearCompletedTasks(),
    onSuccess: (result) => {
      toast({
        title: "Tasks Cleared",
        description: result.message,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/list-tasks"] });
    },
    onError: (error) => {
      toast({
        title: "Clear Failed",
        description: error.message || "Failed to clear completed tasks.",
        variant: "destructive",
      });
    },
  });

  const refreshTasks = () => {
    queryClient.invalidateQueries({ queryKey: ["/api/list-tasks"] });
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "running":
        return <Loader2 className="w-4 h-4 animate-spin text-amber-600" />;
      case "completed":
        return <div className="w-4 h-4 rounded-full bg-emerald-500 flex items-center justify-center text-white text-xs">✓</div>;
      case "failed":
        return <div className="w-4 h-4 rounded-full bg-red-500 flex items-center justify-center text-white text-xs">✗</div>;
      default:
        return <div className="w-4 h-4 rounded-full bg-blue-500" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const variants = {
      initiated: "secondary",
      running: "default",
      completed: "default",
      failed: "destructive",
    } as const;

    const colors = {
      initiated: "bg-blue-100 text-blue-800",
      running: "bg-amber-100 text-amber-800",
      completed: "bg-emerald-100 text-emerald-800",
      failed: "bg-red-100 text-red-800",
    };

    return (
      <Badge className={colors[status as keyof typeof colors] || "bg-gray-100 text-gray-800"}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  const calculateProgress = (task: any) => {
    if (task.status === "completed") return 100;
    if (task.status === "running") return 65; // Mock progress for running tasks
    if (task.status === "failed") return 0;
    return 0;
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">Active Tasks</CardTitle>
          <div className="flex items-center space-x-2">
            <Button 
              variant="ghost" 
              size="sm"
              onClick={refreshTasks}
              disabled={isLoading}
            >
              <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? "animate-spin" : ""}`} />
              Refresh
            </Button>
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => clearTasksMutation.mutate()}
              disabled={clearTasksMutation.isPending}
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Clear Completed
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <div className="text-center">
              <Loader2 className="w-8 h-8 animate-spin mx-auto mb-3 text-blue-600" />
              <p className="text-slate-500">Loading tasks...</p>
            </div>
          </div>
        ) : !tasksData?.tasks.length ? (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Inbox className="w-8 h-8 text-slate-400" />
            </div>
            <p className="text-slate-500">No active tasks</p>
            <p className="text-sm text-slate-400">Start a workflow to see tasks here</p>
          </div>
        ) : (
          <div className="space-y-4">
            {tasksData.tasks.map((task) => (
              <div key={task.task_id} className="border border-slate-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 rounded-full flex items-center justify-center">
                      {getStatusIcon(task.status)}
                    </div>
                    <div>
                      <p className="font-medium text-slate-800 text-sm">{task.task_id}</p>
                      <p className="text-sm text-slate-500">
                        Started {task.started_at ? new Date(task.started_at).toLocaleString() : "Unknown"}
                      </p>
                    </div>
                  </div>
                  {getStatusBadge(task.status)}
                </div>
                
                <div className="grid grid-cols-2 gap-4 text-sm mb-3">
                  <div>
                    <span className="text-slate-500">Pages:</span> 
                    <span className="ml-1">{task.page_numbers ? `[${task.page_numbers.join(", ")}]` : "All"}</span>
                  </div>
                  {task.workflow_id && (
                    <div>
                      <span className="text-slate-500">Workflow ID:</span> 
                      <span className="ml-1 text-xs">{task.workflow_id}</span>
                    </div>
                  )}
                </div>

                {task.status === "running" && (
                  <div className="mb-4">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm text-slate-600">Processing Progress</span>
                      <span className="text-sm text-slate-500">{calculateProgress(task)}%</span>
                    </div>
                    <Progress value={calculateProgress(task)} className="h-2" />
                  </div>
                )}

                {task.status === "completed" && (
                  <div className="flex space-x-2 mt-3">
                    <Button variant="outline" size="sm">
                      <Eye className="w-3 h-3 mr-1" />
                      View Results
                    </Button>
                    <Button variant="outline" size="sm">
                      <Download className="w-3 h-3 mr-1" />
                      Download
                    </Button>
                  </div>
                )}

                {task.errors && task.errors.length > 0 && (
                  <div className="mt-3 p-2 bg-red-50 rounded border-l-4 border-red-400">
                    <p className="text-sm text-red-700 font-medium">Errors:</p>
                    {task.errors.map((error, index) => (
                      <p key={index} className="text-sm text-red-600">{error}</p>
                    ))}
                  </div>
                )}

                {task.duration && (
                  <div className="mt-2 text-sm text-slate-500">
                    Duration: {task.duration}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
