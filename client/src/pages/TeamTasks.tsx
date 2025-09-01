import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Users,
  Clock,
  AlertCircle,
  CheckCircle,
  Filter,
  Search,
  ArrowRight,
  FileText,
  Building,
  Calendar,
  Target,
  Settings,
  ExternalLink,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";

interface ActionableItem {
  action_title: string;
  action_description: string;
  assigned_team: {
    id: string;
    name: string;
    description: string;
    type: string;
  };
  implementation_timeline: string;
  responsible_parties: string;
  compliance_requirements: string;
  documentation_needed: string;
  monitoring_mechanism: string;
  non_compliance_consequences: string;
}

interface DocumentData {
  filename: string;
  department: string;
  summary: string;
  actionable_items: ActionableItem[];
}

interface TeamTasksData {
  documents: DocumentData[];
  metadata: {
    total_files: number;
    analysis_timestamp: string;
    scrape_timestamp: string;
  };
}

export default function TeamTasks() {
  const { toast } = useToast();
  const [data, setData] = useState<TeamTasksData | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedTeam, setSelectedTeam] = useState<string>("all");
  const [selectedPriority, setSelectedPriority] = useState<string>("all");
  const [reassignLoading, setReassignLoading] = useState<string | null>(null);

  // Generate random status for tasks
  const getRandomStatus = (taskId: string) => {
    const statuses = ["Backlog", "Working", "In Review", "Completed"];
    const colors = {
      Backlog:
        "bg-gray-100 text-gray-700 border-gray-300 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-600",
      Working:
        "bg-blue-100 text-blue-700 border-blue-300 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-600",
      "In Review":
        "bg-amber-100 text-amber-700 border-amber-300 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-600",
      Completed:
        "bg-green-100 text-green-700 border-green-300 dark:bg-green-900/30 dark:text-green-300 dark:border-green-600",
    };

    // Use task title as seed for consistent status per task
    const seed = taskId
      .split("")
      .reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const statusIndex = seed % statuses.length;
    const status = statuses[statusIndex];

    return {
      label: status,
      className: colors[status],
    };
  };

  useEffect(() => {
    fetchTasksData();
  }, []);

  const fetchTasksData = async () => {
    try {
      setLoading(true);
      const response = await fetch(
        "https://etlab-projects.pwc.in/sebi-web-scraper-backend/api/analysis-results"
      );
      if (response.ok) {
        const result = await response.json();
        setData(result.data);
      } else {
        toast({
          title: "Error",
          description: "Failed to fetch tasks data from SEBI API",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error fetching tasks:", error);
      toast({
        title: "Connection Error",
        description:
          "Unable to connect to SEBI API. Please check if the service is running.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // Group all tasks by team
  const groupTasksByTeam = () => {
    if (!data) return {};

    const grouped: Record<
      string,
      {
        team: ActionableItem["assigned_team"];
        tasks: Array<ActionableItem & { document: DocumentData }>;
      }
    > = {};

    data.documents.forEach((doc) => {
      doc.actionable_items.forEach((item) => {
        const teamName = item.assigned_team?.name || "Unassigned";
        if (!grouped[teamName]) {
          grouped[teamName] = {
            team: item.assigned_team,
            tasks: [],
          };
        }
        grouped[teamName].tasks.push({
          ...item,
          document: doc,
        });
      });
    });

    return grouped;
  };

  // Get unique teams for filter
  const getUniqueTeams = () => {
    const teams = new Set<string>();
    if (data) {
      data.documents.forEach((doc) => {
        doc.actionable_items.forEach((item) => {
          if (item.assigned_team?.name) {
            teams.add(item.assigned_team.name);
          }
        });
      });
    }
    return Array.from(teams);
  };

  // Filter teams based on search and filters
  const filteredTeamData = () => {
    const grouped = groupTasksByTeam();
    let filtered = Object.entries(grouped);

    // Filter by team
    if (selectedTeam !== "all") {
      filtered = filtered.filter(([teamName]) => teamName === selectedTeam);
    }

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(
        ([teamName, teamData]) =>
          teamName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          teamData.tasks.some(
            (task) =>
              task.action_title
                .toLowerCase()
                .includes(searchTerm.toLowerCase()) ||
              task.action_description
                .toLowerCase()
                .includes(searchTerm.toLowerCase())
          )
      );
    }

    return filtered;
  };

  const getPriorityColor = (timeline: string) => {
    const lower = timeline.toLowerCase();
    if (lower.includes("immediately") || lower.includes("urgent")) {
      return "bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300 border-red-200 dark:border-red-700";
    } else if (lower.includes("30") || lower.includes("month")) {
      return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300 border-yellow-200 dark:border-yellow-700";
    }
    return "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300 border-green-200 dark:border-green-700";
  };

  const getTeamColor = (teamType: string) => {
    const colors: Record<string, string> = {
      legal_compliance: "#8B5CF6",
      operations: "#3B82F6",
      risk_management: "#EF4444",
      finance: "#10B981",
      executive: "#F59E0B",
    };
    return colors[teamType] || "#6B7280";
  };

  // Get all available teams for reassignment
  const getAllTeams = () => {
    // Define default teams as fallback
    const defaultTeams = [
      {
        id: "finance-001",
        name: "Finance",
        type: "finance",
        description: "Financial compliance and reporting",
      },
      {
        id: "executive-001",
        name: "Executive",
        type: "executive",
        description: "Executive oversight and decisions",
      },
      {
        id: "operations-001",
        name: "Operations",
        type: "operations",
        description: "Day-to-day operations",
      },
      {
        id: "risk-001",
        name: "Risk Management",
        type: "risk_management",
        description: "Risk assessment",
      },
      {
        id: "legal-001",
        name: "Legal & Compliance",
        type: "legal_compliance",
        description: "Legal and compliance",
      },
    ];

    const teamsMap = new Map<string, ActionableItem["assigned_team"]>();

    // Add default teams first
    defaultTeams.forEach((team) => {
      teamsMap.set(team.id, team);
    });

    // Add teams from data if available
    if (data) {
      data.documents.forEach((doc) => {
        doc.actionable_items.forEach((item) => {
          if (
            item.assigned_team &&
            item.assigned_team.id &&
            item.assigned_team.id.trim() !== "" &&
            item.assigned_team.name &&
            item.assigned_team.name.trim() !== ""
          ) {
            teamsMap.set(item.assigned_team.id, item.assigned_team);
          }
        });
      });
    }

    return Array.from(teamsMap.values()).filter(
      (team) => team && team.id && team.id.trim() !== "" && team.name
    );
  };

  // Handle team reassignment
  const handleReassignment = async (
    task: ActionableItem & { document: DocumentData },
    newTeamId: string
  ) => {
    const taskKey = `${task.document.filename}-${task.action_title}`;
    setReassignLoading(taskKey);

    try {
      // Simulate API call - in real app, this would update the backend
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // Update local state
      if (data) {
        const updatedData = { ...data };
        updatedData.documents = updatedData.documents.map((doc) => {
          if (doc.filename === task.document.filename) {
            return {
              ...doc,
              actionable_items: doc.actionable_items.map((item) => {
                if (item.action_title === task.action_title) {
                  const newTeam = getAllTeams().find(
                    (team) => team.id === newTeamId
                  );
                  return {
                    ...item,
                    assigned_team: newTeam || item.assigned_team,
                  };
                }
                return item;
              }),
            };
          }
          return doc;
        });
        setData(updatedData);
      }

      toast({
        title: "Task Reassigned",
        description: "Task has been successfully reassigned to the new team.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to reassign task. Please try again.",
        variant: "destructive",
      });
    } finally {
      setReassignLoading(null);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto p-6 space-y-6">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-slate-600 dark:text-slate-400 text-lg">
              Loading team tasks...
            </p>
          </div>
        </div>
      </div>
    );
  }

  const teamData = filteredTeamData();
  const totalTasks = teamData.reduce(
    (acc, [, team]) => acc + team.tasks.length,
    0
  );

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 p-6 rounded-xl border border-blue-200 dark:border-blue-700/50">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-800 dark:text-white mb-2">
              Team Task Management
            </h1>
            <p className="text-slate-600 dark:text-slate-400">
              Track and manage regulatory compliance tasks across all teams
            </p>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
              {totalTasks}
            </div>
            <div className="text-sm text-slate-600 dark:text-slate-400">
              Total Tasks
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <Card className="bg-white dark:bg-slate-800/80 border-slate-200 dark:border-slate-700/50">
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 h-4 w-4" />
                <Input
                  placeholder="Search tasks or teams..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 bg-slate-50 dark:bg-slate-700 border-slate-300 dark:border-slate-600"
                />
              </div>
            </div>
            <div className="flex gap-3">
              <Select value={selectedTeam} onValueChange={setSelectedTeam}>
                <SelectTrigger className="w-48 bg-slate-50 dark:bg-slate-700 border-slate-300 dark:border-slate-600">
                  <SelectValue placeholder="Filter by team" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Teams</SelectItem>
                  {getUniqueTeams().map((team) => (
                    <SelectItem key={team} value={team}>
                      {team}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button
                variant="outline"
                onClick={fetchTasksData}
                className="border-slate-300 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-700"
              >
                <ArrowRight className="h-4 w-4 mr-2" />
                Refresh
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Team Tasks - Jira Column Layout */}
      <div className="overflow-x-auto">
        <div className="flex gap-6 min-w-max pb-6">
          <AnimatePresence>
            {teamData.map(([teamName, teamInfo], index) => (
              <motion.div
                key={teamName}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ delay: index * 0.1 }}
                className="flex-shrink-0 w-80"
              >
                {/* Team Column Header */}
                <div className="bg-gradient-to-r from-white to-slate-50 dark:from-slate-800 dark:to-slate-700 p-4 rounded-t-xl border border-slate-200 dark:border-slate-600">
                  <div className="flex items-center gap-3 mb-2">
                    {teamInfo.team ? (
                      <>
                        <div
                          className="w-5 h-5 rounded-full ring-2 ring-white dark:ring-slate-800 shadow-sm"
                          style={{
                            backgroundColor: getTeamColor(teamInfo.team.type),
                          }}
                        />
                        <div className="flex-1">
                          <h3 className="font-bold text-slate-800 dark:text-white text-lg">
                            {teamInfo.team.name}
                          </h3>
                          <p className="text-xs text-slate-600 dark:text-slate-400">
                            {teamInfo.team.description}
                          </p>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="w-5 h-5 rounded-full bg-slate-400 ring-2 ring-white dark:ring-slate-800 shadow-sm" />
                        <h3 className="font-bold text-slate-800 dark:text-white text-lg">
                          Unassigned Tasks
                        </h3>
                      </>
                    )}
                  </div>
                  <Badge variant="secondary" className="text-xs">
                    {teamInfo.tasks.length} task
                    {teamInfo.tasks.length !== 1 ? "s" : ""}
                  </Badge>
                </div>

                {/* Task Cards Container */}
                <div className="bg-slate-50 dark:bg-slate-800/50 border-l border-r border-b border-slate-200 dark:border-slate-600 rounded-b-xl min-h-[400px] max-h-[600px] overflow-y-auto">
                  <div className="p-3 space-y-3">
                    {teamInfo.tasks.map((task, taskIndex) => (
                      <motion.div
                        key={taskIndex}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: taskIndex * 0.05 }}
                        className="bg-white dark:bg-slate-700 rounded-lg border border-slate-200 dark:border-slate-600 shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer"
                      >
                        <div className="p-4">
                          {/* Task Title & Description */}
                          <div className="mb-3">
                            <h4 className="font-semibold text-slate-800 dark:text-white text-sm mb-2 line-clamp-2">
                              {task.action_title}
                            </h4>
                            <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-3">
                              {task.action_description}
                            </p>
                          </div>

                          {/* Status Badge, Priority and Timeline */}
                          <div className="mb-3 flex items-center gap-2 flex-wrap">
                            <Badge
                              variant="outline"
                              className={`text-xs font-medium border ${
                                getRandomStatus(
                                  task.action_title + task.document.filename
                                ).className
                              }`}
                            >
                              {
                                getRandomStatus(
                                  task.action_title + task.document.filename
                                ).label
                              }
                            </Badge>
                            <Badge
                              variant="outline"
                              className={`text-xs ${getPriorityColor(
                                task.implementation_timeline
                              )}`}
                            >
                              {task.implementation_timeline}
                            </Badge>
                          </div>

                          {/* Document Link */}
                          <div className="mb-3 text-xs">
                            <div className="flex items-center gap-2">
                              <FileText className="w-3 h-3 text-slate-500 flex-shrink-0" />
                              {(task.document as any).original_metadata
                                ?.source_url ? (
                                <a
                                  href={
                                    (task.document as any).original_metadata
                                      .source_url
                                  }
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 hover:underline truncate inline-flex items-center gap-1"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  {task.document.filename.replace(".pdf", "")}
                                  <ExternalLink className="w-2.5 h-2.5 flex-shrink-0" />
                                </a>
                              ) : (
                                <span className="text-slate-600 dark:text-slate-400 truncate">
                                  {task.document.filename.replace(".pdf", "")}
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Responsible Party */}
                          <div className="mb-3 text-xs">
                            <div className="flex items-center gap-2">
                              <Users className="w-3 h-3 text-slate-500 flex-shrink-0" />
                              <span className="text-slate-600 dark:text-slate-400 truncate">
                                {task.responsible_parties}
                              </span>
                            </div>
                          </div>

                          {/* Manage Button */}
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button
                                variant="outline"
                                size="sm"
                                className="w-full text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-700 hover:bg-blue-50 dark:hover:bg-blue-900/20 text-xs h-7"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <Settings className="h-3 w-3 mr-1" />
                                View Details
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 max-w-2xl max-h-[90vh] overflow-y-auto">
                              <DialogHeader>
                                <DialogTitle className="text-slate-900 dark:text-white">
                                  Task Details & Management
                                </DialogTitle>
                              </DialogHeader>
                              <div className="space-y-6">
                                <div>
                                  <div className="flex items-center gap-3 mb-3">
                                    <h3 className="font-semibold text-slate-800 dark:text-white flex-1">
                                      {task.action_title}
                                    </h3>
                                    <Badge
                                      variant="outline"
                                      className={`text-xs font-medium border ${
                                        getRandomStatus(
                                          task.action_title +
                                            task.document.filename
                                        ).className
                                      }`}
                                    >
                                      {
                                        getRandomStatus(
                                          task.action_title +
                                            task.document.filename
                                        ).label
                                      }
                                    </Badge>
                                  </div>
                                  <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
                                    {task.action_description}
                                  </p>
                                </div>

                                {/* Team Reassignment Section */}
                                <div className="bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 p-4 rounded-lg border border-amber-200 dark:border-amber-700">
                                  <div className="flex items-center gap-2 mb-3">
                                    <Users className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                                    <span className="font-medium text-amber-800 dark:text-amber-200">
                                      Team Assignment
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-3">
                                    <div className="flex items-center gap-2">
                                      <span className="text-sm text-amber-700 dark:text-amber-300">
                                        Currently assigned to:
                                      </span>
                                      <div className="flex items-center gap-2">
                                        <div
                                          className="w-3 h-3 rounded-full"
                                          style={{
                                            backgroundColor: getTeamColor(
                                              task.assigned_team?.type || ""
                                            ),
                                          }}
                                        />
                                        <span className="font-medium text-amber-800 dark:text-amber-200">
                                          {task.assigned_team?.name ||
                                            "Unassigned"}
                                        </span>
                                      </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                      <span className="text-sm text-amber-700 dark:text-amber-300">
                                        Reassign to:
                                      </span>
                                      <Select
                                        onValueChange={(value) =>
                                          handleReassignment(task, value)
                                        }
                                        disabled={
                                          reassignLoading ===
                                          `${task.document.filename}-${task.action_title}`
                                        }
                                      >
                                        <SelectTrigger className="w-48 h-8 text-xs bg-white dark:bg-slate-800 border-amber-300 dark:border-amber-600">
                                          <SelectValue placeholder="Select team..." />
                                        </SelectTrigger>
                                        <SelectContent>
                                          {(() => {
                                            try {
                                              const teams = getAllTeams();
                                              if (
                                                !teams ||
                                                teams.length === 0
                                              ) {
                                                return (
                                                  <SelectItem
                                                    value="no-teams"
                                                    disabled
                                                  >
                                                    No teams available
                                                  </SelectItem>
                                                );
                                              }

                                              return teams
                                                .filter(
                                                  (team) =>
                                                    team?.id &&
                                                    team.id.trim() !== "" &&
                                                    team.name &&
                                                    team.name.trim() !== ""
                                                )
                                                .map((team, index) => {
                                                  try {
                                                    const teamId =
                                                      team.id ||
                                                      `fallback-${index}`;
                                                    const teamName =
                                                      team.name ||
                                                      "Unnamed Team";

                                                    // Ensure ID is never empty
                                                    if (
                                                      !teamId ||
                                                      teamId.trim() === ""
                                                    ) {
                                                      return null;
                                                    }

                                                    return (
                                                      <SelectItem
                                                        key={`${teamId}-${index}`}
                                                        value={teamId}
                                                      >
                                                        <div className="flex items-center gap-2">
                                                          <div
                                                            className="w-3 h-3 rounded-full"
                                                            style={{
                                                              backgroundColor:
                                                                getTeamColor(
                                                                  team.type ||
                                                                    ""
                                                                ),
                                                            }}
                                                          />
                                                          {teamName}
                                                        </div>
                                                      </SelectItem>
                                                    );
                                                  } catch (error) {
                                                    console.error(
                                                      "Error rendering team item:",
                                                      error
                                                    );
                                                    return null;
                                                  }
                                                })
                                                .filter(Boolean);
                                            } catch (error) {
                                              console.error(
                                                "Error loading teams:",
                                                error
                                              );
                                              return (
                                                <SelectItem
                                                  value="error-loading"
                                                  disabled
                                                >
                                                  Error loading teams
                                                </SelectItem>
                                              );
                                            }
                                          })()}
                                        </SelectContent>
                                      </Select>
                                      {reassignLoading ===
                                        `${task.document.filename}-${task.action_title}` && (
                                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-amber-600"></div>
                                      )}
                                    </div>
                                  </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                  <div>
                                    <label className="text-sm font-medium text-slate-700 dark:text-slate-300 block mb-2">
                                      Compliance Requirements
                                    </label>
                                    <p className="text-sm text-slate-600 dark:text-slate-400 p-3 bg-slate-50 dark:bg-slate-800 rounded-lg">
                                      {task.compliance_requirements}
                                    </p>
                                  </div>
                                  <div>
                                    <label className="text-sm font-medium text-slate-700 dark:text-slate-300 block mb-2">
                                      Documentation Needed
                                    </label>
                                    <p className="text-sm text-slate-600 dark:text-slate-400 p-3 bg-slate-50 dark:bg-slate-800 rounded-lg">
                                      {task.documentation_needed}
                                    </p>
                                  </div>
                                  <div>
                                    <label className="text-sm font-medium text-slate-700 dark:text-slate-300 block mb-2">
                                      Monitoring Mechanism
                                    </label>
                                    <p className="text-sm text-slate-600 dark:text-slate-400 p-3 bg-slate-50 dark:bg-slate-800 rounded-lg">
                                      {task.monitoring_mechanism}
                                    </p>
                                  </div>
                                  <div>
                                    <label className="text-sm font-medium text-slate-700 dark:text-slate-300 block mb-2">
                                      Non-Compliance Consequences
                                    </label>
                                    <p className="text-sm text-slate-600 dark:text-slate-400 p-3 bg-slate-50 dark:bg-slate-800 rounded-lg">
                                      {task.non_compliance_consequences}
                                    </p>
                                  </div>
                                </div>

                                <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg border border-blue-200 dark:border-blue-700">
                                  <div className="flex items-center gap-2 mb-2">
                                    <Building className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                                    <span className="font-medium text-blue-800 dark:text-blue-200">
                                      Source Document
                                    </span>
                                  </div>
                                  <div className="text-sm text-blue-700 dark:text-blue-300 space-y-2">
                                    <div>
                                      <strong>File:</strong>
                                      {(task.document as any).original_metadata
                                        ?.source_url ? (
                                        <a
                                          href={
                                            (task.document as any)
                                              .original_metadata.source_url
                                          }
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="ml-2 text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 hover:underline inline-flex items-center gap-1"
                                        >
                                          {task.document.filename}
                                          <ExternalLink className="w-3 h-3" />
                                        </a>
                                      ) : (
                                        <span className="ml-2">
                                          {task.document.filename}
                                        </span>
                                      )}
                                    </div>
                                    {(task.document as any).original_metadata
                                      ?.circular_number && (
                                      <div>
                                        <strong>Circular Number:</strong>{" "}
                                        {
                                          (task.document as any)
                                            .original_metadata.circular_number
                                        }
                                      </div>
                                    )}
                                    {(task.document as any).original_metadata
                                      ?.circular_date && (
                                      <div>
                                        <strong>Circular Date:</strong>{" "}
                                        {
                                          (task.document as any)
                                            .original_metadata.circular_date
                                        }
                                      </div>
                                    )}
                                    <div>
                                      <strong>Department:</strong>{" "}
                                      {task.document.department}
                                    </div>
                                    <div>
                                      <strong>Summary:</strong>{" "}
                                      {task.document.summary}
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </DialogContent>
                          </Dialog>
                        </div>
                      </motion.div>
                    ))}

                    {teamInfo.tasks.length === 0 && (
                      <div className="text-center py-8">
                        <div className="text-slate-400 dark:text-slate-500 text-sm">
                          No tasks assigned
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>

      {teamData.length === 0 && (
        <div className="text-center py-16">
          <div className="p-6 bg-slate-100 dark:bg-slate-800 rounded-full w-fit mx-auto mb-6">
            <Users className="h-12 w-12 text-slate-400 dark:text-slate-500" />
          </div>
          <h3 className="text-xl font-semibold text-slate-800 dark:text-white mb-3">
            No Tasks Found
          </h3>
          <p className="text-slate-600 dark:text-slate-400 text-lg mb-6">
            {searchTerm || selectedTeam !== "all"
              ? "Try adjusting your search or filter criteria"
              : "No tasks are currently available"}
          </p>
          <Button
            onClick={fetchTasksData}
            className="bg-blue-600 hover:bg-blue-700"
          >
            <ArrowRight className="h-4 w-4 mr-2" />
            Refresh Data
          </Button>
        </div>
      )}

      {/* Summary Stats */}
      {data && (
        <Card className="bg-gradient-to-r from-slate-50 to-blue-50 dark:from-slate-800/50 dark:to-blue-900/20 border-slate-200 dark:border-slate-700/50">
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-slate-800 dark:text-white">
                  {data.documents.length}
                </div>
                <div className="text-sm text-slate-600 dark:text-slate-400">
                  Documents Processed
                </div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-slate-800 dark:text-white">
                  {totalTasks}
                </div>
                <div className="text-sm text-slate-600 dark:text-slate-400">
                  Total Tasks
                </div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-slate-800 dark:text-white">
                  {teamData.length}
                </div>
                <div className="text-sm text-slate-600 dark:text-slate-400">
                  Active Teams
                </div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-slate-800 dark:text-white">
                  {data.metadata.analysis_timestamp
                    ? new Date(
                        data.metadata.analysis_timestamp
                      ).toLocaleDateString()
                    : "N/A"}
                </div>
                <div className="text-sm text-slate-600 dark:text-slate-400">
                  Last Analysis
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
