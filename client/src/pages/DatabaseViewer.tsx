import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Database, FileText, Users, Clock, ListChecks, Target, RefreshCw } from "lucide-react";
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
  
  const { data: stats, isLoading: statsLoading, refetch: refetchStats } = useQuery<DatabaseStats>({
    queryKey: ["/api/database/stats", refreshKey],
  });

  const { data: teams, isLoading: teamsLoading, refetch: refetchTeams } = useQuery<TeamData[]>({
    queryKey: ["/api/database/teams", refreshKey],
  });

  const { data: documents, isLoading: documentsLoading, refetch: refetchDocuments } = useQuery<DocumentData[]>({
    queryKey: ["/api/database/documents", refreshKey],
  });

  const { data: assignments, isLoading: assignmentsLoading, refetch: refetchAssignments } = useQuery<AssignmentData[]>({
    queryKey: ["/api/database/assignments", refreshKey],
  });

  const { data: timeline, isLoading: timelineLoading, refetch: refetchTimeline } = useQuery<TimelineData[]>({
    queryKey: ["/api/database/timeline", refreshKey],
  });

  const { data: actionableItems, isLoading: itemsLoading, refetch: refetchItems } = useQuery<ActionableItemData[]>({
    queryKey: ["/api/database/actionable-items", refreshKey],
  });

  const { data: itemAssignments, isLoading: itemAssignmentsLoading, refetch: refetchItemAssignments } = useQuery<ItemAssignmentData[]>({
    queryKey: ["/api/database/item-assignments", refreshKey],
  });

  // SEBI tables
  const { data: sebiDocuments, isLoading: sebiDocsLoading, refetch: refetchSebiDocs } = useQuery<any[]>({
    queryKey: ["/api/database/sebi-documents", refreshKey],
  });

  const { data: sebiActionableItems, isLoading: sebiItemsLoading, refetch: refetchSebiItems } = useQuery<any[]>({
    queryKey: ["/api/database/sebi-actionable-items", refreshKey],
  });

  const { data: sebiAnalysisMetadata, isLoading: sebiMetadataLoading, refetch: refetchSebiMetadata } = useQuery<any[]>({
    queryKey: ["/api/database/sebi-analysis-metadata", refreshKey],
  });

  const { data: sebiKeyClauses, isLoading: sebiClausesLoading, refetch: refetchSebiClauses } = useQuery<any[]>({
    queryKey: ["/api/database/sebi-key-clauses", refreshKey],
  });

  const { data: sebiKeyMetrics, isLoading: sebiMetricsLoading, refetch: refetchSebiMetrics } = useQuery<any[]>({
    queryKey: ["/api/database/sebi-key-metrics", refreshKey],
  });

  const handleRefreshAll = () => {
    setRefreshKey(prev => prev + 1);
    refetchStats();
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

  const formatDate = (dateString: string) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleString();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/20 dark:text-emerald-400';
      case 'in_progress': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400';
      case 'assigned': return 'bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-400';
      case 'ai_suggested': return 'bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-400';
      default: return 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-400';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400';
      case 'high': return 'bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-400';
      case 'medium': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400';
      case 'low': return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400';
      default: return 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-400';
    }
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
              <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Database Viewer</h1>
              <p className="text-slate-600 dark:text-slate-400">Monitor all database tables and their content</p>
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
            <CardTitle className="text-slate-900 dark:text-white">Database Statistics</CardTitle>
            <CardDescription>Overview of all table record counts</CardDescription>
          </CardHeader>
          <CardContent>
            {statsLoading ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 xl:grid-cols-11 gap-3">
                {[...Array(11)].map((_, i) => (
                  <div key={i} className="h-20 bg-slate-200 dark:bg-slate-700 rounded-lg animate-pulse" />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 xl:grid-cols-11 gap-3">
                <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-700/50">
                  <div className="flex flex-col items-center gap-1">
                    <Users className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                    <span className="text-xs font-medium text-blue-900 dark:text-blue-200">Teams</span>
                    <span className="text-lg font-bold text-blue-900 dark:text-blue-100">{stats?.teams || 0}</span>
                  </div>
                </div>
                
                <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-700/50">
                  <div className="flex flex-col items-center gap-1">
                    <FileText className="h-4 w-4 text-green-600 dark:text-green-400" />
                    <span className="text-xs font-medium text-green-900 dark:text-green-200">Documents</span>
                    <span className="text-lg font-bold text-green-900 dark:text-green-100">{stats?.documents || 0}</span>
                  </div>
                </div>
                
                <div className="p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg border border-purple-200 dark:border-purple-700/50">
                  <div className="flex flex-col items-center gap-1">
                    <Target className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                    <span className="text-xs font-medium text-purple-900 dark:text-purple-200">Assignments</span>
                    <span className="text-lg font-bold text-purple-900 dark:text-purple-100">{stats?.assignments || 0}</span>
                  </div>
                </div>
                
                <div className="p-3 bg-orange-50 dark:bg-orange-900/20 rounded-lg border border-orange-200 dark:border-orange-700/50">
                  <div className="flex flex-col items-center gap-1">
                    <Clock className="h-4 w-4 text-orange-600 dark:text-orange-400" />
                    <span className="text-xs font-medium text-orange-900 dark:text-orange-200">Timeline</span>
                    <span className="text-lg font-bold text-orange-900 dark:text-orange-100">{stats?.timeline_entries || 0}</span>
                  </div>
                </div>
                
                <div className="p-3 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg border border-indigo-200 dark:border-indigo-700/50">
                  <div className="flex flex-col items-center gap-1">
                    <ListChecks className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                    <span className="text-xs font-medium text-indigo-900 dark:text-indigo-200">Action Items</span>
                    <span className="text-lg font-bold text-indigo-900 dark:text-indigo-100">{stats?.actionable_items || 0}</span>
                  </div>
                </div>
                
                <div className="p-3 bg-pink-50 dark:bg-pink-900/20 rounded-lg border border-pink-200 dark:border-pink-700/50">
                  <div className="flex flex-col items-center gap-1">
                    <Target className="h-4 w-4 text-pink-600 dark:text-pink-400" />
                    <span className="text-xs font-medium text-pink-900 dark:text-pink-200">Item Assigns</span>
                    <span className="text-lg font-bold text-pink-900 dark:text-pink-100">{stats?.item_assignments || 0}</span>
                  </div>
                </div>
                
                <div className="p-3 bg-amber-50 dark:bg-amber-900/20 rounded-lg border border-amber-200 dark:border-amber-700/50">
                  <div className="flex flex-col items-center gap-1">
                    <Database className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                    <span className="text-xs font-medium text-amber-900 dark:text-amber-200">SEBI Docs</span>
                    <span className="text-lg font-bold text-amber-900 dark:text-amber-100">{stats?.sebi_documents || 0}</span>
                  </div>
                </div>
                
                <div className="p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border border-yellow-200 dark:border-yellow-700/50">
                  <div className="flex flex-col items-center gap-1">
                    <ListChecks className="h-4 w-4 text-yellow-600 dark:text-yellow-400" />
                    <span className="text-xs font-medium text-yellow-900 dark:text-yellow-200">SEBI Items</span>
                    <span className="text-lg font-bold text-yellow-900 dark:text-yellow-100">{stats?.sebi_actionable_items || 0}</span>
                  </div>
                </div>
                
                <div className="p-3 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg border border-emerald-200 dark:border-emerald-700/50">
                  <div className="flex flex-col items-center gap-1">
                    <Database className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                    <span className="text-xs font-medium text-emerald-900 dark:text-emerald-200">SEBI Meta</span>
                    <span className="text-lg font-bold text-emerald-900 dark:text-emerald-100">{stats?.sebi_analysis_metadata || 0}</span>
                  </div>
                </div>
                
                <div className="p-3 bg-teal-50 dark:bg-teal-900/20 rounded-lg border border-teal-200 dark:border-teal-700/50">
                  <div className="flex flex-col items-center gap-1">
                    <FileText className="h-4 w-4 text-teal-600 dark:text-teal-400" />
                    <span className="text-xs font-medium text-teal-900 dark:text-teal-200">SEBI Clauses</span>
                    <span className="text-lg font-bold text-teal-900 dark:text-teal-100">{stats?.sebi_key_clauses || 0}</span>
                  </div>
                </div>
                
                <div className="p-3 bg-cyan-50 dark:bg-cyan-900/20 rounded-lg border border-cyan-200 dark:border-cyan-700/50">
                  <div className="flex flex-col items-center gap-1">
                    <Target className="h-4 w-4 text-cyan-600 dark:text-cyan-400" />
                    <span className="text-xs font-medium text-cyan-900 dark:text-cyan-200">SEBI Metrics</span>
                    <span className="text-lg font-bold text-cyan-900 dark:text-cyan-100">{stats?.sebi_key_metrics || 0}</span>
                  </div>
                </div>
                
                <div className="p-4 bg-rose-50 dark:bg-rose-900/20 rounded-lg border border-rose-200 dark:border-rose-700/50">
                  <div className="flex items-center gap-2 mb-1">
                    <Target className="h-4 w-4 text-rose-600 dark:text-rose-400" />
                    <span className="text-sm font-medium text-rose-900 dark:text-rose-200">Item Assigns</span>
                  </div>
                  <span className="text-2xl font-bold text-rose-900 dark:text-rose-100">{stats?.item_assignments || 0}</span>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Database Tables */}
        <Card className="bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700">
          <CardHeader>
            <CardTitle className="text-slate-900 dark:text-white">Database Tables</CardTitle>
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
                <ScrollArea className="h-[600px] w-full">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Description</TableHead>
                        <TableHead>Color</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Created</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {teamsLoading ? (
                        [...Array(5)].map((_, i) => (
                          <TableRow key={i}>
                            {[...Array(6)].map((_, j) => (
                              <TableCell key={j}>
                                <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded animate-pulse" />
                              </TableCell>
                            ))}
                          </TableRow>
                        ))
                      ) : teams?.map((team) => (
                        <TableRow key={team.id}>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <div 
                                className="w-3 h-3 rounded-full" 
                                style={{ backgroundColor: team.color }}
                              />
                              <span className="font-medium">{team.name}</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className="capitalize">
                              {team.type.replace('_', ' ')}
                            </Badge>
                          </TableCell>
                          <TableCell className="max-w-xs truncate">{team.description}</TableCell>
                          <TableCell>
                            <code className="text-xs bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded">
                              {team.color}
                            </code>
                          </TableCell>
                          <TableCell>
                            <Badge className={team.isActive ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400' : 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400'}>
                              {team.isActive ? 'Active' : 'Inactive'}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-sm text-slate-600 dark:text-slate-400">
                            {formatDate(team.createdAt)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </ScrollArea>
              </TabsContent>

              {/* Documents Table */}
              <TabsContent value="documents">
                <ScrollArea className="h-[600px] w-full">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Filename</TableHead>
                        <TableHead>Title</TableHead>
                        <TableHead>Department</TableHead>
                        <TableHead>Content Length</TableHead>
                        <TableHead>Workflow ID</TableHead>
                        <TableHead>Analysis Date</TableHead>
                        <TableHead>Created</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {documentsLoading ? (
                        [...Array(5)].map((_, i) => (
                          <TableRow key={i}>
                            {[...Array(7)].map((_, j) => (
                              <TableCell key={j}>
                                <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded animate-pulse" />
                              </TableCell>
                            ))}
                          </TableRow>
                        ))
                      ) : documents?.map((doc) => (
                        <TableRow key={doc.id}>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <FileText className="h-4 w-4 text-slate-500" />
                              <span className="font-medium max-w-xs truncate">{doc.filename}</span>
                            </div>
                          </TableCell>
                          <TableCell className="max-w-xs truncate">{doc.title || 'No title'}</TableCell>
                          <TableCell>
                            {doc.department ? (
                              <Badge variant="outline">{doc.department}</Badge>
                            ) : (
                              <span className="text-slate-400">N/A</span>
                            )}
                          </TableCell>
                          <TableCell>{doc.contentLength?.toLocaleString() || 'N/A'}</TableCell>
                          <TableCell>
                            {doc.workflowId ? (
                              <code className="text-xs bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded">
                                {doc.workflowId.substring(0, 8)}...
                              </code>
                            ) : (
                              <span className="text-slate-400">N/A</span>
                            )}
                          </TableCell>
                          <TableCell className="text-sm text-slate-600 dark:text-slate-400">
                            {formatDate(doc.analysisTimestamp)}
                          </TableCell>
                          <TableCell className="text-sm text-slate-600 dark:text-slate-400">
                            {formatDate(doc.createdAt)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </ScrollArea>
              </TabsContent>

              {/* Assignments Table */}
              <TabsContent value="assignments">
                <ScrollArea className="h-[600px] w-full">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Document</TableHead>
                        <TableHead>Team</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Priority</TableHead>
                        <TableHead>Assigned By</TableHead>
                        <TableHead>Due Date</TableHead>
                        <TableHead>Created</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {assignmentsLoading ? (
                        [...Array(5)].map((_, i) => (
                          <TableRow key={i}>
                            {[...Array(7)].map((_, j) => (
                              <TableCell key={j}>
                                <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded animate-pulse" />
                              </TableCell>
                            ))}
                          </TableRow>
                        ))
                      ) : assignments?.map((assignment) => (
                        <TableRow key={assignment.id}>
                          <TableCell>
                            <div className="max-w-xs truncate">
                              {assignment.document?.filename || assignment.documentId.substring(0, 8) + '...'}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              {assignment.team?.color && (
                                <div 
                                  className="w-3 h-3 rounded-full" 
                                  style={{ backgroundColor: assignment.team.color }}
                                />
                              )}
                              <span>{assignment.team?.name || assignment.teamId.substring(0, 8) + '...'}</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge className={getStatusColor(assignment.status)}>
                              {assignment.status?.replace('_', ' ') || 'unknown'}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge className={getPriorityColor(assignment.priority)}>
                              {assignment.priority || 'medium'}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-sm">
                            {assignment.assignedBy || 'System'}
                          </TableCell>
                          <TableCell className="text-sm text-slate-600 dark:text-slate-400">
                            {formatDate(assignment.dueDate)}
                          </TableCell>
                          <TableCell className="text-sm text-slate-600 dark:text-slate-400">
                            {formatDate(assignment.createdAt)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </ScrollArea>
              </TabsContent>

              {/* Timeline Table */}
              <TabsContent value="timeline">
                <ScrollArea className="h-[600px] w-full">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Assignment</TableHead>
                        <TableHead>Action</TableHead>
                        <TableHead>Performed By</TableHead>
                        <TableHead>Reason</TableHead>
                        <TableHead>Created</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {timelineLoading ? (
                        [...Array(5)].map((_, i) => (
                          <TableRow key={i}>
                            {[...Array(5)].map((_, j) => (
                              <TableCell key={j}>
                                <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded animate-pulse" />
                              </TableCell>
                            ))}
                          </TableRow>
                        ))
                      ) : timeline && timeline.length > 0 ? timeline.map((entry) => (
                        <TableRow key={entry.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                          <TableCell className="p-4">
                            <code className="text-xs bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded font-mono">
                              {entry.assignmentId.substring(0, 8)}...
                            </code>
                          </TableCell>
                          <TableCell className="p-4">
                            <Badge variant="outline" className="capitalize">
                              {entry.action.replace('_', ' ')}
                            </Badge>
                          </TableCell>
                          <TableCell className="p-4 text-sm font-medium">
                            {entry.performedBy || 'System'}
                          </TableCell>
                          <TableCell className="p-4 max-w-xs truncate text-sm">
                            {entry.reason || 'No reason provided'}
                          </TableCell>
                          <TableCell className="p-4 text-sm text-slate-600 dark:text-slate-400">
                            {formatDate(entry.createdAt)}
                          </TableCell>
                        </TableRow>
                      )) : (
                        <TableRow>
                          <TableCell colSpan={5} className="p-8 text-center text-slate-500 dark:text-slate-400">
                            No timeline entries found
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </ScrollArea>
              </TabsContent>

              {/* Actionable Items Table */}
              <TabsContent value="actionable-items">
                <ScrollArea className="h-[600px] w-full">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Title</TableHead>
                        <TableHead>Document</TableHead>
                        <TableHead>Priority</TableHead>
                        <TableHead>Timeline</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Created</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {itemsLoading ? (
                        [...Array(5)].map((_, i) => (
                          <TableRow key={i}>
                            {[...Array(6)].map((_, j) => (
                              <TableCell key={j}>
                                <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded animate-pulse" />
                              </TableCell>
                            ))}
                          </TableRow>
                        ))
                      ) : actionableItems && actionableItems.length > 0 ? actionableItems.map((item) => (
                        <TableRow key={item.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                          <TableCell className="p-4 max-w-xs">
                            <div className="font-medium truncate">{item.title}</div>
                            {item.description && (
                              <div className="text-xs text-slate-500 dark:text-slate-400 truncate mt-1">
                                {item.description.substring(0, 100)}...
                              </div>
                            )}
                          </TableCell>
                          <TableCell className="p-4">
                            <div className="max-w-xs truncate text-sm">
                              {item.document?.filename || (
                                <code className="text-xs bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded font-mono">
                                  {item.documentId.substring(0, 8)}...
                                </code>
                              )}
                            </div>
                          </TableCell>
                          <TableCell className="p-4">
                            <Badge className={getPriorityColor(item.priority)}>
                              {item.priority || 'medium'}
                            </Badge>
                          </TableCell>
                          <TableCell className="p-4 text-sm">
                            {item.implementationTimeline || 'Not specified'}
                          </TableCell>
                          <TableCell>
                            <Badge className={item.isCompleted ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400' : 'bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-400'}>
                              {item.isCompleted ? 'Completed' : 'Pending'}
                            </Badge>
                          </TableCell>
                          <TableCell className="p-4 text-sm text-slate-600 dark:text-slate-400">
                            {formatDate(item.createdAt)}
                          </TableCell>
                        </TableRow>
                      )) : (
                        <TableRow>
                          <TableCell colSpan={6} className="p-8 text-center text-slate-500 dark:text-slate-400">
                            No actionable items found
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </ScrollArea>
              </TabsContent>

              {/* Item Assignments Table */}
              <TabsContent value="item-assignments">
                <ScrollArea className="h-[600px] w-full">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Action Item</TableHead>
                        <TableHead>Team</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Assigned By</TableHead>
                        <TableHead>Due Date</TableHead>
                        <TableHead>Created</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {itemAssignmentsLoading ? (
                        [...Array(5)].map((_, i) => (
                          <TableRow key={i}>
                            {[...Array(6)].map((_, j) => (
                              <TableCell key={j}>
                                <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded animate-pulse" />
                              </TableCell>
                            ))}
                          </TableRow>
                        ))
                      ) : itemAssignments?.map((assignment) => (
                        <TableRow key={assignment.id}>
                          <TableCell className="max-w-xs truncate">
                            {assignment.actionableItem?.title || assignment.actionableItemId.substring(0, 8) + '...'}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              {assignment.team?.color && (
                                <div 
                                  className="w-3 h-3 rounded-full" 
                                  style={{ backgroundColor: assignment.team.color }}
                                />
                              )}
                              <span>{assignment.team?.name || assignment.teamId.substring(0, 8) + '...'}</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge className={getStatusColor(assignment.status)}>
                              {assignment.status?.replace('_', ' ') || 'assigned'}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-sm">
                            {assignment.assignedBy || 'System'}
                          </TableCell>
                          <TableCell className="text-sm text-slate-600 dark:text-slate-400">
                            {formatDate(assignment.dueDate)}
                          </TableCell>
                          <TableCell className="text-sm text-slate-600 dark:text-slate-400">
                            {formatDate(assignment.createdAt)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </ScrollArea>
              </TabsContent>

              {/* SEBI Documents Table */}
              <TabsContent value="sebi-documents">
                <ScrollArea className="h-[600px] w-full">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>ID</TableHead>
                        <TableHead>Filename</TableHead>
                        <TableHead>Title</TableHead>
                        <TableHead>Department</TableHead>
                        <TableHead>Circular Number</TableHead>
                        <TableHead>Circular Date</TableHead>
                        <TableHead>Content Length</TableHead>
                        <TableHead>Created</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {sebiDocsLoading ? (
                        [...Array(5)].map((_, i) => (
                          <TableRow key={i}>
                            {[...Array(8)].map((_, j) => (
                              <TableCell key={j}>
                                <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded animate-pulse" />
                              </TableCell>
                            ))}
                          </TableRow>
                        ))
                      ) : sebiDocuments?.map((doc) => (
                        <TableRow key={doc.id}>
                          <TableCell>
                            <code className="text-xs bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded">
                              {doc.id?.substring(0, 8)}...
                            </code>
                          </TableCell>
                          <TableCell className="max-w-xs truncate">{doc.filename || 'N/A'}</TableCell>
                          <TableCell className="max-w-xs truncate">{doc.title || 'N/A'}</TableCell>
                          <TableCell>{doc.department || 'N/A'}</TableCell>
                          <TableCell>{doc.circular_number || 'N/A'}</TableCell>
                          <TableCell>{doc.circular_date ? new Date(doc.circular_date).toLocaleDateString() : 'N/A'}</TableCell>
                          <TableCell>{doc.content_length?.toLocaleString() || 'N/A'}</TableCell>
                          <TableCell className="text-sm text-slate-600 dark:text-slate-400">
                            {formatDate(doc.created_at)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </ScrollArea>
              </TabsContent>

              {/* SEBI Actionable Items Table */}
              <TabsContent value="sebi-items">
                <ScrollArea className="h-[600px] w-full">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>ID</TableHead>
                        <TableHead>Action Title</TableHead>
                        <TableHead>Document ID</TableHead>
                        <TableHead>Responsible Parties</TableHead>
                        <TableHead>Timeline</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Assigned Team</TableHead>
                        <TableHead>Created</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {sebiItemsLoading ? (
                        [...Array(5)].map((_, i) => (
                          <TableRow key={i}>
                            {[...Array(8)].map((_, j) => (
                              <TableCell key={j}>
                                <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded animate-pulse" />
                              </TableCell>
                            ))}
                          </TableRow>
                        ))
                      ) : sebiActionableItems?.map((item) => (
                        <TableRow key={item.id}>
                          <TableCell>
                            <code className="text-xs bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded">
                              {item.id?.substring(0, 8)}...
                            </code>
                          </TableCell>
                          <TableCell className="max-w-xs truncate">{item.action_title || 'N/A'}</TableCell>
                          <TableCell>
                            <code className="text-xs bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded">
                              {item.document_id?.substring(0, 8)}...
                            </code>
                          </TableCell>
                          <TableCell className="max-w-xs truncate">{item.responsible_parties || 'N/A'}</TableCell>
                          <TableCell>{item.implementation_timeline || 'N/A'}</TableCell>
                          <TableCell>
                            <Badge className={item.is_completed ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400' : 'bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-400'}>
                              {item.is_completed ? 'Completed' : 'Pending'}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            {item.assigned_team_id ? (
                              <code className="text-xs bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded">
                                {item.assigned_team_id.substring(0, 8)}...
                              </code>
                            ) : 'N/A'}
                          </TableCell>
                          <TableCell className="text-sm text-slate-600 dark:text-slate-400">
                            {formatDate(item.created_at)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </ScrollArea>
              </TabsContent>

              {/* SEBI Analysis Metadata Table */}
              <TabsContent value="sebi-metadata">
                <ScrollArea className="h-[600px] w-full">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>ID</TableHead>
                        <TableHead>Total Files</TableHead>
                        <TableHead>Workflow ID</TableHead>
                        <TableHead>Scrape Timestamp</TableHead>
                        <TableHead>Analysis Timestamp</TableHead>
                        <TableHead>Created</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {sebiMetadataLoading ? (
                        [...Array(5)].map((_, i) => (
                          <TableRow key={i}>
                            {[...Array(6)].map((_, j) => (
                              <TableCell key={j}>
                                <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded animate-pulse" />
                              </TableCell>
                            ))}
                          </TableRow>
                        ))
                      ) : sebiAnalysisMetadata?.map((meta) => (
                        <TableRow key={meta.id}>
                          <TableCell>
                            <code className="text-xs bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded">
                              {meta.id?.substring(0, 8)}...
                            </code>
                          </TableCell>
                          <TableCell>{meta.total_files || 0}</TableCell>
                          <TableCell>
                            <code className="text-xs bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded">
                              {meta.workflow_id || 'N/A'}
                            </code>
                          </TableCell>
                          <TableCell className="text-sm text-slate-600 dark:text-slate-400">
                            {formatDate(meta.scrape_timestamp)}
                          </TableCell>
                          <TableCell className="text-sm text-slate-600 dark:text-slate-400">
                            {formatDate(meta.analysis_timestamp)}
                          </TableCell>
                          <TableCell className="text-sm text-slate-600 dark:text-slate-400">
                            {formatDate(meta.created_at)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </ScrollArea>
              </TabsContent>

              {/* SEBI Key Clauses Table */}
              <TabsContent value="sebi-clauses">
                <ScrollArea className="h-[600px] w-full">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>ID</TableHead>
                        <TableHead>Document ID</TableHead>
                        <TableHead>Clause Title</TableHead>
                        <TableHead>Regulatory Impact</TableHead>
                        <TableHead>Compliance Level</TableHead>
                        <TableHead>Effective Date</TableHead>
                        <TableHead>Created</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {sebiClausesLoading ? (
                        [...Array(5)].map((_, i) => (
                          <TableRow key={i}>
                            {[...Array(7)].map((_, j) => (
                              <TableCell key={j}>
                                <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded animate-pulse" />
                              </TableCell>
                            ))}
                          </TableRow>
                        ))
                      ) : sebiKeyClauses?.map((clause) => (
                        <TableRow key={clause.id}>
                          <TableCell>
                            <code className="text-xs bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded">
                              {clause.id?.substring(0, 8)}...
                            </code>
                          </TableCell>
                          <TableCell>
                            <code className="text-xs bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded">
                              {clause.document_id?.substring(0, 8)}...
                            </code>
                          </TableCell>
                          <TableCell className="max-w-xs truncate">{clause.clause_title || 'N/A'}</TableCell>
                          <TableCell className="max-w-xs truncate">{clause.regulatory_impact || 'N/A'}</TableCell>
                          <TableCell>
                            <Badge variant="outline">{clause.compliance_level || 'N/A'}</Badge>
                          </TableCell>
                          <TableCell>{clause.effective_date ? new Date(clause.effective_date).toLocaleDateString() : 'N/A'}</TableCell>
                          <TableCell className="text-sm text-slate-600 dark:text-slate-400">
                            {formatDate(clause.created_at)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </ScrollArea>
              </TabsContent>

              {/* SEBI Key Metrics Table */}
              <TabsContent value="sebi-metrics">
                <ScrollArea className="h-[600px] w-full">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>ID</TableHead>
                        <TableHead>Document ID</TableHead>
                        <TableHead>Metric Type</TableHead>
                        <TableHead>Metric Value</TableHead>
                        <TableHead>Description</TableHead>
                        <TableHead>Applicable Entities</TableHead>
                        <TableHead>Reporting Frequency</TableHead>
                        <TableHead>Created</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {sebiMetricsLoading ? (
                        [...Array(5)].map((_, i) => (
                          <TableRow key={i}>
                            {[...Array(8)].map((_, j) => (
                              <TableCell key={j}>
                                <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded animate-pulse" />
                              </TableCell>
                            ))}
                          </TableRow>
                        ))
                      ) : sebiKeyMetrics?.map((metric) => (
                        <TableRow key={metric.id}>
                          <TableCell>
                            <code className="text-xs bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded">
                              {metric.id?.substring(0, 8)}...
                            </code>
                          </TableCell>
                          <TableCell>
                            <code className="text-xs bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded">
                              {metric.document_id?.substring(0, 8)}...
                            </code>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline">{metric.metric_type || 'N/A'}</Badge>
                          </TableCell>
                          <TableCell>{metric.metric_value || 'N/A'}</TableCell>
                          <TableCell className="max-w-xs truncate">{metric.metric_description || 'N/A'}</TableCell>
                          <TableCell className="max-w-xs truncate">{metric.applicable_entities || 'N/A'}</TableCell>
                          <TableCell>{metric.reporting_frequency || 'N/A'}</TableCell>
                          <TableCell className="text-sm text-slate-600 dark:text-slate-400">
                            {formatDate(metric.created_at)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </ScrollArea>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}