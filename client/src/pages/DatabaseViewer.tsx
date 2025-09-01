import { useQuery } from "@tanstack/react-query";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Database,
  FileText,
  Users,
  Clock,
  ListChecks,
  Target,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { useState } from "react";

interface DatabaseStats {
  teams: number;
  documents: number;
  assignments: number;
  timeline_entries: number;
  actionable_items: number;
  item_assignments: number;
  sebi_documents: number;
  sebi_actionable_items: number;
  sebi_analysis_metadata: number;
  sebi_key_clauses: number;
  sebi_key_metrics: number;
}

interface TeamData {
  id: string;
  name: string;
  type: string;
  description: string;
  color: string;
  isActive: boolean;
  createdAt: string;
}

interface DocumentData {
  id: string;
  filename: string;
  title: string;
  summary: string;
  department: string;
  contentLength: number;
  workflowId: string;
  analysisTimestamp: string;
  createdAt: string;
}

interface AssignmentData {
  id: string;
  documentId: string;
  teamId: string;
  status: string;
  priority: string;
  assignedBy: string;
  aiSuggestionReason: string;
  dueDate: string;
  completedAt: string;
  createdAt: string;
  document?: { filename: string; title: string };
  team?: { name: string; color: string };
}

interface TimelineData {
  id: string;
  assignmentId: string;
  action: string;
  fromTeamId: string;
  toTeamId: string;
  performedBy: string;
  reason: string;
  createdAt: string;
}

interface ActionableItemData {
  id: string;
  documentId: string;
  title: string;
  description: string;
  responsibleParties: string;
  implementationTimeline: string;
  priority: string;
  isCompleted: boolean;
  createdAt: string;
  document?: { filename: string };
}

interface ItemAssignmentData {
  id: string;
  actionableItemId: string;
  teamId: string;
  status: string;
  assignedBy: string;
  dueDate: string;
  completedAt: string;
  createdAt: string;
  actionableItem?: { title: string };
  team?: { name: string; color: string };
}

export default function DatabaseViewer() {
  const [refreshKey, setRefreshKey] = useState(0);
  const [activeTab, setActiveTab] = useState("overview");

  // API configuration with fallback
  const EXTERNAL_API_BASE =
    "https://etlab-projects.pwc.in/sebi-web-scraper-backend";
  const LOCAL_API_BASE = "/api";

  // Enhanced API fetching with automatic fallback to local endpoints
  const fetchWithFallback = async (
    externalEndpoint: string,
    localEndpoint: string
  ) => {
    try {
      const response = await fetch(`${EXTERNAL_API_BASE}${externalEndpoint}`);
      if (!response.ok) throw new Error("External API failed");
      return { data: await response.json(), source: "external" };
    } catch (error) {
      console.warn(
        "External API unavailable, using local data:",
        error.message
      );
      const response = await fetch(`${LOCAL_API_BASE}${localEndpoint}`);
      if (!response.ok) throw new Error("Both external and local APIs failed");
      return { data: await response.json(), source: "local" };
    }
  };

  // Database summary with fallback
  const {
    data: databaseSummary,
    isLoading: summaryLoading,
    error: summaryError,
    refetch: refetchSummary,
  } = useQuery({
    queryKey: ["database", "summary", refreshKey],
    queryFn: async () => {
      const result = await fetchWithFallback("/api/database/summary", "/stats");
      return result.data;
    },
    staleTime: 30000,
    retry: 1,
  });

  const {
    data: allTablesData,
    isLoading: allTablesLoading,
    error: allTablesError,
    refetch: refetchAllTables,
  } = useQuery({
    queryKey: ["database", "all-tables", refreshKey],
    queryFn: async () => {
      const result = await fetchWithFallback("/api/database/tables", "/stats");
      return result.data;
    },
    staleTime: 60000,
    retry: 1,
  });

  // Individual table data fetching with fallback
  const fetchTableData = async (tableName: string) => {
    const localEndpointMap: Record<string, string> = {
      teams: "/teams",
      documents: "/documents",
      assignments: "/assignments",
      timeline: "/timeline",
      actionable_items: "/actionable-items",
      item_assignments: "/item-assignments",
      sebi_documents: "/documents",
      sebi_actionable_items: "/actionable-items",
      sebi_analysis_metadata: "/stats",
      sebi_key_clauses: "/actionable-items",
      sebi_key_metrics: "/stats",
    };

    const localEndpoint = localEndpointMap[tableName] || "/stats";
    const result = await fetchWithFallback(
      `/api/database/table/${tableName}?limit=100&offset=0`,
      localEndpoint
    );
    return result.data;
  };

  const {
    data: teamsData,
    isLoading: teamsLoading,
    error: teamsError,
    refetch: refetchTeams,
  } = useQuery({
    queryKey: ["database", "teams", refreshKey],
    queryFn: () => fetchTableData("teams"),
    staleTime: 60000,
    retry: 1,
  });

  const {
    data: documentsData,
    isLoading: documentsLoading,
    error: documentsError,
    refetch: refetchDocuments,
  } = useQuery({
    queryKey: ["database", "documents", refreshKey],
    queryFn: () => fetchTableData("documents"),
    staleTime: 60000,
    retry: 1,
  });

  const {
    data: assignmentsData,
    isLoading: assignmentsLoading,
    error: assignmentsError,
    refetch: refetchAssignments,
  } = useQuery({
    queryKey: ["external-api", "document_assignments", refreshKey],
    queryFn: () => fetchTableData("document_assignments"),
    staleTime: 30000,
    retry: 2,
  });

  const {
    data: timelineData,
    isLoading: timelineLoading,
    error: timelineError,
    refetch: refetchTimeline,
  } = useQuery({
    queryKey: ["external-api", "assignment_timeline", refreshKey],
    queryFn: () => fetchTableData("assignment_timeline"),
    staleTime: 30000,
    retry: 2,
  });

  const {
    data: itemsData,
    isLoading: itemsLoading,
    error: itemsError,
    refetch: refetchItems,
  } = useQuery({
    queryKey: ["external-api", "actionable_items", refreshKey],
    queryFn: () => fetchTableData("actionable_items"),
    staleTime: 60000,
    retry: 2,
  });

  const {
    data: itemAssignmentsData,
    isLoading: itemAssignmentsLoading,
    error: itemAssignmentsError,
    refetch: refetchItemAssignments,
  } = useQuery({
    queryKey: ["external-api", "item_assignments", refreshKey],
    queryFn: () => fetchTableData("item_assignments"),
    staleTime: 30000,
    retry: 2,
  });

  // SEBI tables
  const {
    data: sebiDocumentsData,
    isLoading: sebiDocsLoading,
    refetch: refetchSebiDocs,
  } = useQuery({
    queryKey: ["external-api", "sebi_documents", refreshKey],
    queryFn: () => fetchTableData("sebi_documents"),
    staleTime: 60000,
    retry: 2,
  });

  const {
    data: sebiActionableItemsData,
    isLoading: sebiItemsLoading,
    refetch: refetchSebiItems,
  } = useQuery({
    queryKey: ["external-api", "sebi_actionable_items", refreshKey],
    queryFn: () => fetchTableData("sebi_actionable_items"),
    staleTime: 60000,
    retry: 2,
  });

  const {
    data: sebiAnalysisMetadataData,
    isLoading: sebiMetadataLoading,
    refetch: refetchSebiMetadata,
  } = useQuery({
    queryKey: ["external-api", "sebi_analysis_metadata", refreshKey],
    queryFn: () => fetchTableData("sebi_analysis_metadata"),
    staleTime: 60000,
    retry: 2,
  });

  const {
    data: sebiKeyClausesData,
    isLoading: sebiClausesLoading,
    refetch: refetchSebiClauses,
  } = useQuery({
    queryKey: ["external-api", "sebi_key_clauses", refreshKey],
    queryFn: () => fetchTableData("sebi_key_clauses"),
    staleTime: 60000,
    retry: 2,
  });

  const {
    data: sebiKeyMetricsData,
    isLoading: sebiMetricsLoading,
    refetch: refetchSebiMetrics,
  } = useQuery({
    queryKey: ["external-api", "sebi_key_metrics", refreshKey],
    queryFn: () => fetchTableData("sebi_key_metrics"),
    staleTime: 60000,
    retry: 2,
  });

  // Extract data from API responses
  const stats = databaseSummary?.table_counts;
  const teams = teamsData?.data;
  const documents = documentsData?.data;
  const assignments = assignmentsData?.data;
  const timeline = timelineData?.data;
  const actionableItems = itemsData?.data;
  const itemAssignments = itemAssignmentsData?.data;
  const sebiDocuments = sebiDocumentsData?.data;
  const sebiActionableItems = sebiActionableItemsData?.data;
  const sebiAnalysisMetadata = sebiAnalysisMetadataData?.data;
  const sebiKeyClauses = sebiKeyClausesData?.data;
  const sebiKeyMetrics = sebiKeyMetricsData?.data;

  // Combined loading states
  const statsLoading = summaryLoading;

  const handleRefreshAll = () => {
    setRefreshKey((prev) => prev + 1);
    refetchSummary();
    refetchAllTables();
    refetchTeams();
    refetchDocuments();
    refetchAssignments();
    refetchTimeline();
    refetchItems();
    refetchItemAssignments();
    refetchSebiDocs();
    refetchSebiItems();
    refetchSebiMetadata();
    refetchSebiClauses();
    refetchSebiMetrics();
  };

  const formatDate = (dateString: string | null | undefined) => {
    if (!dateString) return "N/A";
    try {
      return new Date(dateString).toLocaleString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return "Invalid Date";
    }
  };

  const formatFileSize = (bytes: number | null | undefined) => {
    if (!bytes || bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const truncateText = (
    text: string | null | undefined,
    maxLength: number = 50
  ) => {
    if (!text) return "N/A";
    return text.length > maxLength
      ? text.substring(0, maxLength) + "..."
      : text;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/20 dark:text-emerald-400";
      case "in_progress":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400";
      case "assigned":
        return "bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-400";
      case "ai_suggested":
        return "bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-400";
      default:
        return "bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-400";
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "critical":
        return "bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400";
      case "high":
        return "bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-400";
      case "medium":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400";
      case "low":
        return "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400";
      default:
        return "bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-400";
    }
  };

  // Reusable components for better UX
  const ErrorAlert = ({ error }: { error: any }) => (
    <Alert className="mb-4 border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-900/20">
      <AlertCircle className="h-4 w-4 text-red-600 dark:text-red-400" />
      <AlertDescription className="text-red-700 dark:text-red-300">
        Failed to load data: {error?.message || "Unknown error"}
      </AlertDescription>
    </Alert>
  );

  const LoadingSkeleton = ({
    rows = 5,
    cols = 4,
  }: {
    rows?: number;
    cols?: number;
  }) => (
    <div className="space-y-2">
      {[...Array(rows)].map((_, i) => (
        <div key={i} className="flex space-x-4">
          {[...Array(cols)].map((_, j) => (
            <Skeleton key={j} className="h-8 flex-1" />
          ))}
        </div>
      ))}
    </div>
  );

  const EmptyState = ({
    message,
    icon: Icon = Database,
  }: {
    message: string;
    icon?: any;
  }) => (
    <div className="flex flex-col items-center justify-center py-12 text-slate-500 dark:text-slate-400">
      <Icon className="h-12 w-12 mb-4 opacity-50" />
      <p className="text-lg font-medium">{message}</p>
    </div>
  );

  const DataTable = ({
    data,
    loading,
    error,
    headers,
    renderRow,
    emptyMessage = "No data found",
  }: {
    data: any[];
    loading: boolean;
    error: any;
    headers: string[];
    renderRow: (item: any) => React.ReactNode;
    emptyMessage?: string;
  }) => {
    if (error) return <ErrorAlert error={error} />;
    if (loading) return <LoadingSkeleton rows={5} cols={headers.length} />;

    return (
      <div className="rounded-lg border border-slate-200 dark:border-slate-800 overflow-hidden">
        <ScrollArea className="h-[600px] w-full">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50 dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800">
                {headers.map((header, index) => (
                  <TableHead
                    key={index}
                    className="font-semibold text-slate-900 dark:text-slate-100"
                  >
                    {header}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {data && data.length > 0 ? (
                data.map((item, index) => (
                  <TableRow
                    key={item.id || index}
                    className="hover:bg-slate-50 dark:hover:bg-slate-800/50"
                  >
                    {renderRow(item)}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={headers.length}
                    className="p-8 text-center text-slate-500 dark:text-slate-400"
                  >
                    {emptyMessage}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </ScrollArea>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl">
              <Database className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
                Database Viewer
              </h1>
              <p className="text-slate-600 dark:text-slate-400">
                Monitor all database tables and their content
              </p>
            </div>
          </div>
          <Button onClick={handleRefreshAll} className="gap-2">
            <RefreshCw className="h-4 w-4" />
            Refresh All
          </Button>
        </div>

        {/* Database Statistics */}
        <Card className="bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700">
          <CardHeader>
            <CardTitle className="text-slate-900 dark:text-white">
              Database Statistics
            </CardTitle>
            <CardDescription>
              Overview of all table record counts
            </CardDescription>
          </CardHeader>
          <CardContent>
            {statsLoading ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 xl:grid-cols-11 gap-3">
                {[...Array(11)].map((_, i) => (
                  <div
                    key={i}
                    className="h-20 bg-slate-200 dark:bg-slate-700 rounded-lg animate-pulse"
                  />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 xl:grid-cols-11 gap-3">
                <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-700/50">
                  <div className="flex flex-col items-center gap-1">
                    <Users className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                    <span className="text-xs font-medium text-blue-900 dark:text-blue-200">
                      Teams
                    </span>
                    <span className="text-lg font-bold text-blue-900 dark:text-blue-100">
                      {stats?.teams || 0}
                    </span>
                  </div>
                </div>

                <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-700/50">
                  <div className="flex flex-col items-center gap-1">
                    <FileText className="h-4 w-4 text-green-600 dark:text-green-400" />
                    <span className="text-xs font-medium text-green-900 dark:text-green-200">
                      Documents
                    </span>
                    <span className="text-lg font-bold text-green-900 dark:text-green-100">
                      {stats?.documents || 0}
                    </span>
                  </div>
                </div>

                <div className="p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg border border-purple-200 dark:border-purple-700/50">
                  <div className="flex flex-col items-center gap-1">
                    <Target className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                    <span className="text-xs font-medium text-purple-900 dark:text-purple-200">
                      Assignments
                    </span>
                    <span className="text-lg font-bold text-purple-900 dark:text-purple-100">
                      {stats?.assignments || 0}
                    </span>
                  </div>
                </div>

                <div className="p-3 bg-orange-50 dark:bg-orange-900/20 rounded-lg border border-orange-200 dark:border-orange-700/50">
                  <div className="flex flex-col items-center gap-1">
                    <Clock className="h-4 w-4 text-orange-600 dark:text-orange-400" />
                    <span className="text-xs font-medium text-orange-900 dark:text-orange-200">
                      Timeline
                    </span>
                    <span className="text-lg font-bold text-orange-900 dark:text-orange-100">
                      {stats?.timeline_entries || 0}
                    </span>
                  </div>
                </div>

                <div className="p-3 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg border border-indigo-200 dark:border-indigo-700/50">
                  <div className="flex flex-col items-center gap-1">
                    <ListChecks className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                    <span className="text-xs font-medium text-indigo-900 dark:text-indigo-200">
                      Action Items
                    </span>
                    <span className="text-lg font-bold text-indigo-900 dark:text-indigo-100">
                      {stats?.actionable_items || 0}
                    </span>
                  </div>
                </div>

                <div className="p-3 bg-pink-50 dark:bg-pink-900/20 rounded-lg border border-pink-200 dark:border-pink-700/50">
                  <div className="flex flex-col items-center gap-1">
                    <Target className="h-4 w-4 text-pink-600 dark:text-pink-400" />
                    <span className="text-xs font-medium text-pink-900 dark:text-pink-200">
                      Item Assigns
                    </span>
                    <span className="text-lg font-bold text-pink-900 dark:text-pink-100">
                      {stats?.item_assignments || 0}
                    </span>
                  </div>
                </div>

                <div className="p-3 bg-amber-50 dark:bg-amber-900/20 rounded-lg border border-amber-200 dark:border-amber-700/50">
                  <div className="flex flex-col items-center gap-1">
                    <Database className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                    <span className="text-xs font-medium text-amber-900 dark:text-amber-200">
                      SEBI Docs
                    </span>
                    <span className="text-lg font-bold text-amber-900 dark:text-amber-100">
                      {stats?.sebi_documents || 0}
                    </span>
                  </div>
                </div>

                <div className="p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border border-yellow-200 dark:border-yellow-700/50">
                  <div className="flex flex-col items-center gap-1">
                    <ListChecks className="h-4 w-4 text-yellow-600 dark:text-yellow-400" />
                    <span className="text-xs font-medium text-yellow-900 dark:text-yellow-200">
                      SEBI Items
                    </span>
                    <span className="text-lg font-bold text-yellow-900 dark:text-yellow-100">
                      {stats?.sebi_actionable_items || 0}
                    </span>
                  </div>
                </div>

                <div className="p-3 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg border border-emerald-200 dark:border-emerald-700/50">
                  <div className="flex flex-col items-center gap-1">
                    <Database className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                    <span className="text-xs font-medium text-emerald-900 dark:text-emerald-200">
                      SEBI Meta
                    </span>
                    <span className="text-lg font-bold text-emerald-900 dark:text-emerald-100">
                      {stats?.sebi_analysis_metadata || 0}
                    </span>
                  </div>
                </div>

                <div className="p-3 bg-teal-50 dark:bg-teal-900/20 rounded-lg border border-teal-200 dark:border-teal-700/50">
                  <div className="flex flex-col items-center gap-1">
                    <FileText className="h-4 w-4 text-teal-600 dark:text-teal-400" />
                    <span className="text-xs font-medium text-teal-900 dark:text-teal-200">
                      SEBI Clauses
                    </span>
                    <span className="text-lg font-bold text-teal-900 dark:text-teal-100">
                      {stats?.sebi_key_clauses || 0}
                    </span>
                  </div>
                </div>

                <div className="p-3 bg-cyan-50 dark:bg-cyan-900/20 rounded-lg border border-cyan-200 dark:border-cyan-700/50">
                  <div className="flex flex-col items-center gap-1">
                    <Target className="h-4 w-4 text-cyan-600 dark:text-cyan-400" />
                    <span className="text-xs font-medium text-cyan-900 dark:text-cyan-200">
                      SEBI Metrics
                    </span>
                    <span className="text-lg font-bold text-cyan-900 dark:text-cyan-100">
                      {stats?.sebi_key_metrics || 0}
                    </span>
                  </div>
                </div>

                <div className="p-4 bg-rose-50 dark:bg-rose-900/20 rounded-lg border border-rose-200 dark:border-rose-700/50">
                  <div className="flex items-center gap-2 mb-1">
                    <Target className="h-4 w-4 text-rose-600 dark:text-rose-400" />
                    <span className="text-sm font-medium text-rose-900 dark:text-rose-200">
                      Item Assigns
                    </span>
                  </div>
                  <span className="text-2xl font-bold text-rose-900 dark:text-rose-100">
                    {stats?.item_assignments || 0}
                  </span>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Database Tables */}
        <Card className="bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700">
          <CardHeader>
            <CardTitle className="text-slate-900 dark:text-white">
              Database Tables
            </CardTitle>
            <CardDescription>Browse all table data</CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="teams" className="w-full">
              <TabsList className="grid w-full grid-cols-11 gap-1 mb-6 text-xs">
                <TabsTrigger value="teams">Teams</TabsTrigger>
                <TabsTrigger value="documents">Documents</TabsTrigger>
                <TabsTrigger value="assignments">Assignments</TabsTrigger>
                <TabsTrigger value="timeline">Timeline</TabsTrigger>
                <TabsTrigger value="actionable-items">Action Items</TabsTrigger>
                <TabsTrigger value="item-assignments">Item Assigns</TabsTrigger>
                <TabsTrigger value="sebi-documents">SEBI Docs</TabsTrigger>
                <TabsTrigger value="sebi-items">SEBI Items</TabsTrigger>
                <TabsTrigger value="sebi-metadata">SEBI Meta</TabsTrigger>
                <TabsTrigger value="sebi-clauses">SEBI Clauses</TabsTrigger>
                <TabsTrigger value="sebi-metrics">SEBI Metrics</TabsTrigger>
              </TabsList>

              {/* Teams Table */}
              <TabsContent value="teams">
                <DataTable
                  data={teams || []}
                  loading={teamsLoading}
                  error={teamsError}
                  headers={[
                    "Name",
                    "Type",
                    "Description",
                    "Color",
                    "Status",
                    "Created",
                  ]}
                  emptyMessage="No teams found"
                  renderRow={(team) => (
                    <>
                      <TableCell className="p-4">
                        <div className="flex items-center gap-2">
                          <div
                            className="w-3 h-3 rounded-full border border-slate-300 dark:border-slate-600"
                            style={{ backgroundColor: team.color }}
                          />
                          <span className="font-medium">{team.name}</span>
                        </div>
                      </TableCell>
                      <TableCell className="p-4">
                        <Badge variant="outline" className="capitalize">
                          {team.type?.replace("_", " ") || "N/A"}
                        </Badge>
                      </TableCell>
                      <TableCell className="p-4 max-w-xs">
                        {truncateText(team.description, 60)}
                      </TableCell>
                      <TableCell className="p-4">
                        <code className="text-xs bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded font-mono">
                          {team.color || "N/A"}
                        </code>
                      </TableCell>
                      <TableCell className="p-4">
                        <Badge
                          className={
                            team.isActive
                              ? "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400"
                              : "bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400"
                          }
                        >
                          {team.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </TableCell>
                      <TableCell className="p-4 text-sm text-slate-600 dark:text-slate-400">
                        {formatDate(team.createdAt)}
                      </TableCell>
                    </>
                  )}
                />
              </TabsContent>

              {/* Documents Table */}
              <TabsContent value="documents">
                <DataTable
                  data={documents || []}
                  loading={documentsLoading}
                  error={documentsError}
                  headers={[
                    "Filename",
                    "Title",
                    "Department",
                    "Size",
                    "Workflow ID",
                    "Analysis Date",
                    "Created",
                  ]}
                  emptyMessage="No documents found"
                  renderRow={(doc) => (
                    <>
                      <TableCell className="p-4">
                        <div className="flex items-center gap-2">
                          <FileText className="h-4 w-4 text-slate-500 dark:text-slate-400 flex-shrink-0" />
                          <span className="font-medium max-w-xs truncate">
                            {doc.filename || "Unknown"}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="p-4 max-w-xs">
                        {truncateText(doc.title, 40)}
                      </TableCell>
                      <TableCell className="p-4">
                        {doc.department ? (
                          <Badge variant="outline">{doc.department}</Badge>
                        ) : (
                          <span className="text-slate-400 dark:text-slate-500">
                            N/A
                          </span>
                        )}
                      </TableCell>
                      <TableCell className="p-4 text-sm">
                        {formatFileSize(doc.contentLength)}
                      </TableCell>
                      <TableCell className="p-4">
                        {doc.workflowId ? (
                          <code className="text-xs bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded font-mono">
                            {doc.workflowId.substring(0, 8)}...
                          </code>
                        ) : (
                          <span className="text-slate-400 dark:text-slate-500">
                            N/A
                          </span>
                        )}
                      </TableCell>
                      <TableCell className="p-4 text-sm text-slate-600 dark:text-slate-400">
                        {formatDate(doc.analysisTimestamp)}
                      </TableCell>
                      <TableCell className="p-4 text-sm text-slate-600 dark:text-slate-400">
                        {formatDate(doc.createdAt)}
                      </TableCell>
                    </>
                  )}
                />
              </TabsContent>

              {/* Assignments Table */}
              <TabsContent value="assignments">
                <DataTable
                  data={assignments || []}
                  loading={assignmentsLoading}
                  error={assignmentsError}
                  headers={[
                    "Document",
                    "Team",
                    "Status",
                    "Priority",
                    "Assigned By",
                    "Due Date",
                    "Created",
                  ]}
                  emptyMessage="No assignments found"
                  renderRow={(assignment) => (
                    <>
                      <TableCell className="p-4 max-w-xs">
                        {assignment.document?.filename ? (
                          <div className="flex items-center gap-2">
                            <FileText className="h-4 w-4 text-slate-500 dark:text-slate-400 flex-shrink-0" />
                            <span className="truncate">
                              {assignment.document.filename}
                            </span>
                          </div>
                        ) : (
                          <code className="text-xs bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded font-mono">
                            {assignment.documentId.substring(0, 8)}...
                          </code>
                        )}
                      </TableCell>
                      <TableCell className="p-4">
                        <div className="flex items-center gap-2">
                          {assignment.team?.color && (
                            <div
                              className="w-3 h-3 rounded-full border border-slate-300 dark:border-slate-600"
                              style={{ backgroundColor: assignment.team.color }}
                            />
                          )}
                          <span>
                            {assignment.team?.name || (
                              <code className="text-xs bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded font-mono">
                                {assignment.teamId.substring(0, 8)}...
                              </code>
                            )}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="p-4">
                        <Badge className={getStatusColor(assignment.status)}>
                          {assignment.status?.replace("_", " ") || "unknown"}
                        </Badge>
                      </TableCell>
                      <TableCell className="p-4">
                        <Badge
                          className={getPriorityColor(assignment.priority)}
                        >
                          {assignment.priority || "medium"}
                        </Badge>
                      </TableCell>
                      <TableCell className="p-4 text-sm">
                        {assignment.assignedBy || "System"}
                      </TableCell>
                      <TableCell className="p-4 text-sm text-slate-600 dark:text-slate-400">
                        {formatDate(assignment.dueDate)}
                      </TableCell>
                      <TableCell className="p-4 text-sm text-slate-600 dark:text-slate-400">
                        {formatDate(assignment.createdAt)}
                      </TableCell>
                    </>
                  )}
                />
              </TabsContent>

              {/* Timeline Table */}
              <TabsContent value="timeline">
                <DataTable
                  data={timeline || []}
                  loading={timelineLoading}
                  error={timelineError}
                  headers={[
                    "Assignment ID",
                    "Action",
                    "Performed By",
                    "Reason",
                    "Created",
                  ]}
                  emptyMessage="No timeline entries found"
                  renderRow={(entry) => (
                    <>
                      <TableCell className="p-4">
                        <code className="text-xs bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded font-mono">
                          {entry.assignmentId.substring(0, 8)}...
                        </code>
                      </TableCell>
                      <TableCell className="p-4">
                        <Badge variant="outline" className="capitalize">
                          {entry.action?.replace("_", " ") || "unknown"}
                        </Badge>
                      </TableCell>
                      <TableCell className="p-4 text-sm font-medium">
                        {entry.performedBy || "System"}
                      </TableCell>
                      <TableCell className="p-4 max-w-xs">
                        {truncateText(entry.reason, 60)}
                      </TableCell>
                      <TableCell className="p-4 text-sm text-slate-600 dark:text-slate-400">
                        {formatDate(entry.createdAt)}
                      </TableCell>
                    </>
                  )}
                />
              </TabsContent>

              {/* Actionable Items Table */}
              <TabsContent value="actionable-items">
                <DataTable
                  data={actionableItems || []}
                  loading={itemsLoading}
                  error={itemsError}
                  headers={[
                    "Title",
                    "Document",
                    "Priority",
                    "Timeline",
                    "Status",
                    "Created",
                  ]}
                  emptyMessage="No actionable items found"
                  renderRow={(item) => (
                    <>
                      <TableCell className="p-4 max-w-xs">
                        <div className="font-medium">
                          {truncateText(item.title, 40)}
                        </div>
                        {item.description && (
                          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                            {truncateText(item.description, 60)}
                          </div>
                        )}
                      </TableCell>
                      <TableCell className="p-4">
                        <div className="max-w-xs truncate text-sm">
                          {item.document?.filename || (
                            <code className="text-xs bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded font-mono">
                              {item.documentId?.substring(0, 8)}...
                            </code>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="p-4">
                        <Badge className={getPriorityColor(item.priority)}>
                          {item.priority || "medium"}
                        </Badge>
                      </TableCell>
                      <TableCell className="p-4 text-sm">
                        {item.implementationTimeline || "Not specified"}
                      </TableCell>
                      <TableCell className="p-4">
                        <Badge
                          className={
                            item.isCompleted
                              ? "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400"
                              : "bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-400"
                          }
                        >
                          {item.isCompleted ? "Completed" : "Pending"}
                        </Badge>
                      </TableCell>
                      <TableCell className="p-4 text-sm text-slate-600 dark:text-slate-400">
                        {formatDate(item.createdAt)}
                      </TableCell>
                    </>
                  )}
                />
              </TabsContent>

              {/* Item Assignments Table */}
              <TabsContent value="item-assignments">
                <DataTable
                  data={itemAssignments || []}
                  loading={itemAssignmentsLoading}
                  error={itemAssignmentsError}
                  headers={[
                    "Action Item",
                    "Team",
                    "Status",
                    "Assigned By",
                    "Due Date",
                    "Created",
                  ]}
                  emptyMessage="No item assignments found"
                  renderRow={(assignment: any) => (
                    <>
                      <TableCell className="p-4 max-w-xs">
                        {assignment.actionableItem?.title ? (
                          truncateText(assignment.actionableItem.title, 40)
                        ) : (
                          <code className="text-xs bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded font-mono">
                            {assignment.actionableItemId?.substring(0, 8)}...
                          </code>
                        )}
                      </TableCell>
                      <TableCell className="p-4">
                        <div className="flex items-center gap-2">
                          {assignment.team?.color && (
                            <div
                              className="w-3 h-3 rounded-full border border-slate-300 dark:border-slate-600"
                              style={{ backgroundColor: assignment.team.color }}
                            />
                          )}
                          <span>
                            {assignment.team?.name || (
                              <code className="text-xs bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded font-mono">
                                {assignment.teamId?.substring(0, 8)}...
                              </code>
                            )}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="p-4">
                        <Badge className={getStatusColor(assignment.status)}>
                          {assignment.status?.replace("_", " ") || "assigned"}
                        </Badge>
                      </TableCell>
                      <TableCell className="p-4 text-sm">
                        {assignment.assignedBy || "System"}
                      </TableCell>
                      <TableCell className="p-4 text-sm text-slate-600 dark:text-slate-400">
                        {formatDate(assignment.dueDate)}
                      </TableCell>
                      <TableCell className="p-4 text-sm text-slate-600 dark:text-slate-400">
                        {formatDate(assignment.createdAt)}
                      </TableCell>
                    </>
                  )}
                />
              </TabsContent>

              {/* SEBI Documents Table */}
              <TabsContent value="sebi-documents">
                <DataTable
                  data={sebiDocuments || []}
                  loading={sebiDocsLoading}
                  error={summaryError}
                  headers={[
                    "ID",
                    "Filename",
                    "Title",
                    "Department",
                    "Circular Number",
                    "Circular Date",
                    "Content Length",
                    "Created",
                  ]}
                  emptyMessage="No SEBI documents found"
                  renderRow={(doc: any) => (
                    <>
                      <TableCell className="p-4">
                        <code className="text-xs bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded font-mono">
                          {doc.id?.substring(0, 8)}...
                        </code>
                      </TableCell>
                      <TableCell className="p-4 max-w-xs">
                        {truncateText(doc.filename, 30)}
                      </TableCell>
                      <TableCell className="p-4 max-w-xs">
                        {truncateText(doc.title, 40)}
                      </TableCell>
                      <TableCell className="p-4">
                        {doc.department ? (
                          <Badge variant="outline">{doc.department}</Badge>
                        ) : (
                          <span className="text-slate-400 dark:text-slate-500">
                            N/A
                          </span>
                        )}
                      </TableCell>
                      <TableCell className="p-4">
                        {doc.circular_number || "N/A"}
                      </TableCell>
                      <TableCell className="p-4 text-sm">
                        {doc.circular_date
                          ? new Date(doc.circular_date).toLocaleDateString()
                          : "N/A"}
                      </TableCell>
                      <TableCell className="p-4 text-sm">
                        {formatFileSize(doc.content_length)}
                      </TableCell>
                      <TableCell className="p-4 text-sm text-slate-600 dark:text-slate-400">
                        {formatDate(doc.created_at)}
                      </TableCell>
                    </>
                  )}
                />
              </TabsContent>

              {/* SEBI Actionable Items Table */}
              <TabsContent value="sebi-items">
                <DataTable
                  data={sebiActionableItems || []}
                  loading={sebiItemsLoading}
                  error={summaryError}
                  headers={[
                    "ID",
                    "Action Title",
                    "Document ID",
                    "Responsible Parties",
                    "Timeline",
                    "Status",
                    "Assigned Team",
                    "Created",
                  ]}
                  emptyMessage="No SEBI actionable items found"
                  renderRow={(item: any) => (
                    <>
                      <TableCell className="p-4">
                        <code className="text-xs bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded font-mono">
                          {item.id?.substring(0, 8)}...
                        </code>
                      </TableCell>
                      <TableCell className="p-4 max-w-xs">
                        {truncateText(item.action_title, 40)}
                      </TableCell>
                      <TableCell className="p-4">
                        <code className="text-xs bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded font-mono">
                          {item.document_id?.substring(0, 8)}...
                        </code>
                      </TableCell>
                      <TableCell className="p-4 max-w-xs">
                        {truncateText(item.responsible_parties, 40)}
                      </TableCell>
                      <TableCell className="p-4 text-sm">
                        {item.implementation_timeline || "N/A"}
                      </TableCell>
                      <TableCell className="p-4">
                        <Badge
                          className={
                            item.is_completed
                              ? "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400"
                              : "bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-400"
                          }
                        >
                          {item.is_completed ? "Completed" : "Pending"}
                        </Badge>
                      </TableCell>
                      <TableCell className="p-4">
                        {item.assigned_team_id ? (
                          <code className="text-xs bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded font-mono">
                            {item.assigned_team_id.substring(0, 8)}...
                          </code>
                        ) : (
                          <span className="text-slate-400 dark:text-slate-500">
                            N/A
                          </span>
                        )}
                      </TableCell>
                      <TableCell className="p-4 text-sm text-slate-600 dark:text-slate-400">
                        {formatDate(item.created_at)}
                      </TableCell>
                    </>
                  )}
                />
              </TabsContent>

              {/* SEBI Analysis Metadata Table */}
              <TabsContent value="sebi-metadata">
                <DataTable
                  data={sebiAnalysisMetadata || []}
                  loading={sebiMetadataLoading}
                  error={summaryError}
                  headers={[
                    "ID",
                    "Total Files",
                    "Workflow ID",
                    "Scrape Timestamp",
                    "Analysis Timestamp",
                    "Created",
                  ]}
                  emptyMessage="No SEBI analysis metadata found"
                  renderRow={(meta: any) => (
                    <>
                      <TableCell className="p-4">
                        <code className="text-xs bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded font-mono">
                          {meta.id?.substring(0, 8)}...
                        </code>
                      </TableCell>
                      <TableCell className="p-4 text-center">
                        <Badge variant="secondary">
                          {meta.total_files || 0}
                        </Badge>
                      </TableCell>
                      <TableCell className="p-4">
                        <code className="text-xs bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded font-mono">
                          {meta.workflow_id
                            ? meta.workflow_id.substring(0, 12) + "..."
                            : "N/A"}
                        </code>
                      </TableCell>
                      <TableCell className="p-4 text-sm text-slate-600 dark:text-slate-400">
                        {formatDate(meta.scrape_timestamp)}
                      </TableCell>
                      <TableCell className="p-4 text-sm text-slate-600 dark:text-slate-400">
                        {formatDate(meta.analysis_timestamp)}
                      </TableCell>
                      <TableCell className="p-4 text-sm text-slate-600 dark:text-slate-400">
                        {formatDate(meta.created_at)}
                      </TableCell>
                    </>
                  )}
                />
              </TabsContent>

              {/* SEBI Key Clauses Table */}
              <TabsContent value="sebi-clauses">
                <DataTable
                  data={sebiKeyClauses || []}
                  loading={sebiClausesLoading}
                  error={summaryError}
                  headers={[
                    "ID",
                    "Document ID",
                    "Clause Title",
                    "Regulatory Impact",
                    "Compliance Level",
                    "Effective Date",
                    "Created",
                  ]}
                  emptyMessage="No SEBI key clauses found"
                  renderRow={(clause: any) => (
                    <>
                      <TableCell className="p-4">
                        <code className="text-xs bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded font-mono">
                          {clause.id?.substring(0, 8)}...
                        </code>
                      </TableCell>
                      <TableCell className="p-4">
                        <code className="text-xs bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded font-mono">
                          {clause.document_id?.substring(0, 8)}...
                        </code>
                      </TableCell>
                      <TableCell className="p-4 max-w-xs">
                        {truncateText(clause.clause_title, 40)}
                      </TableCell>
                      <TableCell className="p-4 max-w-xs">
                        {truncateText(clause.regulatory_impact, 50)}
                      </TableCell>
                      <TableCell className="p-4">
                        <Badge variant="outline">
                          {clause.compliance_level || "N/A"}
                        </Badge>
                      </TableCell>
                      <TableCell className="p-4 text-sm">
                        {clause.effective_date
                          ? new Date(clause.effective_date).toLocaleDateString()
                          : "N/A"}
                      </TableCell>
                      <TableCell className="p-4 text-sm text-slate-600 dark:text-slate-400">
                        {formatDate(clause.created_at)}
                      </TableCell>
                    </>
                  )}
                />
              </TabsContent>

              {/* SEBI Key Metrics Table */}
              <TabsContent value="sebi-metrics">
                <DataTable
                  data={sebiKeyMetrics || []}
                  loading={sebiMetricsLoading}
                  error={summaryError}
                  headers={[
                    "ID",
                    "Document ID",
                    "Metric Type",
                    "Metric Value",
                    "Description",
                    "Applicable Entities",
                    "Reporting Frequency",
                    "Created",
                  ]}
                  emptyMessage="No SEBI key metrics found"
                  renderRow={(metric: any) => (
                    <>
                      <TableCell className="p-4">
                        <code className="text-xs bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded font-mono">
                          {metric.id?.substring(0, 8)}...
                        </code>
                      </TableCell>
                      <TableCell className="p-4">
                        <code className="text-xs bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded font-mono">
                          {metric.document_id?.substring(0, 8)}...
                        </code>
                      </TableCell>
                      <TableCell className="p-4">
                        <Badge variant="outline">
                          {metric.metric_type || "N/A"}
                        </Badge>
                      </TableCell>
                      <TableCell className="p-4 font-medium">
                        {metric.metric_value || "N/A"}
                      </TableCell>
                      <TableCell className="p-4 max-w-xs">
                        {truncateText(metric.metric_description, 50)}
                      </TableCell>
                      <TableCell className="p-4 max-w-xs">
                        {truncateText(metric.applicable_entities, 40)}
                      </TableCell>
                      <TableCell className="p-4 text-sm">
                        {metric.reporting_frequency || "N/A"}
                      </TableCell>
                      <TableCell className="p-4 text-sm text-slate-600 dark:text-slate-400">
                        {formatDate(metric.created_at)}
                      </TableCell>
                    </>
                  )}
                />
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
