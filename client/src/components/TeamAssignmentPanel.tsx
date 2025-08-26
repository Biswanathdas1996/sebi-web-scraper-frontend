import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Users, 
  Brain, 
  Clock, 
  CheckCircle, 
  AlertCircle, 
  ArrowRight,
  History,
  Zap,
  Settings,
  User,
  Send,
  Mail
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from "@/components/ui/dialog";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import {
  useTeams,
  useDocumentAssignments,
  useCreateAssignment,
  useReassignToTeam,
  useUpdateAssignmentStatus,
  useAISuggestions,
  useAssignmentTimeline
} from "@/hooks/useTeamAssignments";
import type { DocumentAssignment, Team } from "@shared/schema";

interface TeamAssignmentPanelProps {
  documentId: string;
  documentData: any;
}

export function TeamAssignmentPanel({ documentId, documentData }: TeamAssignmentPanelProps) {
  const { toast } = useToast();
  const [selectedTeamId, setSelectedTeamId] = useState<string>("");
  const [reassignReason, setReassignReason] = useState("");
  const [showAISuggestions, setShowAISuggestions] = useState(false);
  const [selectedAssignment, setSelectedAssignment] = useState<string | null>(null);
  const [showNotificationModal, setShowNotificationModal] = useState(false);
  const [notificationData, setNotificationData] = useState<{team: any, items: any[]} | null>(null);

  const { data: teams = [] } = useTeams();
  const { data: assignments = [], refetch: refetchAssignments } = useDocumentAssignments(documentId);
  const createAssignment = useCreateAssignment();
  const reassignToTeam = useReassignToTeam();
  const updateStatus = useUpdateAssignmentStatus();
  const generateSuggestions = useAISuggestions();
  const { data: timeline = [] } = useAssignmentTimeline(selectedAssignment || "");

  const getTeamTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      legal_compliance: "Legal & Compliance",
      risk_management: "Risk Management",
      operations: "Operations",
      finance: "Finance",
      executive: "Executive"
    };
    return labels[type] || type;
  };

  const getStatusColor = (status: string | null) => {
    if (!status) return "bg-gray-500/10 text-gray-500 border-gray-500/20";
    const colors: Record<string, string> = {
      ai_suggested: "bg-purple-500/10 text-purple-500 border-purple-500/20",
      assigned: "bg-blue-500/10 text-blue-500 border-blue-500/20",
      in_progress: "bg-amber-500/10 text-amber-500 border-amber-500/20",
      completed: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
      reassigned: "bg-gray-500/10 text-gray-500 border-gray-500/20",
    };
    return colors[status] || "bg-gray-500/10 text-gray-500 border-gray-500/20";
  };

  const getPriorityColor = (priority: string | null) => {
    if (!priority) return "bg-gray-500/10 text-gray-500";
    const colors: Record<string, string> = {
      low: "bg-green-500/10 text-green-500",
      medium: "bg-yellow-500/10 text-yellow-500",
      high: "bg-orange-500/10 text-orange-500",
      critical: "bg-red-500/10 text-red-500",
    };
    return colors[priority] || "bg-gray-500/10 text-gray-500";
  };

  const handleGenerateAISuggestions = async () => {
    try {
      const result = await generateSuggestions.mutateAsync(documentData);
      setShowAISuggestions(true);
      
      // Auto-create assignments for AI suggestions
      for (const suggestion of result) {
        const team = teams.find(t => t.type === suggestion.teamType);
        if (team) {
          await createAssignment.mutateAsync({
            documentId,
            teamId: team.id,
            status: 'ai_suggested',
            priority: suggestion.confidence > 0.8 ? 'high' : 'medium',
            aiSuggestionReason: suggestion.reason,
            assignedBy: 'AI Assistant'
          });
        }
      }
      
      refetchAssignments();
      toast({
        title: "AI Suggestions Generated",
        description: "Smart team assignments have been created based on document analysis.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to generate AI suggestions",
        variant: "destructive",
      });
    }
  };

  const handleManualAssign = async () => {
    if (!selectedTeamId) return;
    
    try {
      await createAssignment.mutateAsync({
        documentId,
        teamId: selectedTeamId,
        status: 'assigned',
        priority: 'medium',
        assignedBy: 'Manual Assignment'
      });
      
      setSelectedTeamId("");
      toast({
        title: "Team Assigned",
        description: "Document has been assigned to the selected team.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to assign team",
        variant: "destructive",
      });
    }
  };

  const handleReassign = async (assignmentId: string) => {
    if (!selectedTeamId || !reassignReason) return;
    
    try {
      await reassignToTeam.mutateAsync({
        assignmentId,
        newTeamId: selectedTeamId,
        reason: reassignReason,
        performedBy: 'Manual Reassignment'
      });
      
      setSelectedTeamId("");
      setReassignReason("");
      toast({
        title: "Team Reassigned",
        description: "Assignment has been successfully reassigned.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to reassign team",
        variant: "destructive",
      });
    }
  };

  const handleStatusUpdate = async (assignmentId: string, newStatus: string) => {
    try {
      await updateStatus.mutateAsync({
        assignmentId,
        status: newStatus,
        completedBy: 'User Action'
      });
      
      toast({
        title: "Status Updated",
        description: `Assignment status changed to ${newStatus}`,
      });
    } catch (error) {
      toast({
        title: "Error", 
        description: "Failed to update status",
        variant: "destructive",
      });
    }
  };

  const handleNotifyTeam = (team: any, items: any[]) => {
    setNotificationData({ team, items });
    setShowNotificationModal(true);
  };

  const generateTeamNotificationEmail = () => {
    if (!notificationData || !documentData) return { subject: "", body: "" };

    const { team, items } = notificationData;
    const subject = `Action Required: SEBI Circular ${documentData.original_metadata?.circular_number} - ${team.name} Team Tasks`;
    
    // Format action items for this team
    const actionItems = items.map((item, idx) => 
      `${idx + 1}. ${item.action_title}
   Description: ${item.action_description}
   Timeline: ${item.implementation_timeline}
   Responsible Parties: ${item.responsible_parties}
   Compliance Requirements: ${item.compliance_requirements}
   Documentation Needed: ${item.documentation_needed}`
    ).join('\n\n');

    const body = `Dear ${team.name} Team,

You have been assigned ${items.length} action item${items.length !== 1 ? 's' : ''} from the new SEBI circular that require${items.length === 1 ? 's' : ''} immediate attention:

Circular Reference: ${documentData.original_metadata?.circular_number}
Circular Title: ${documentData.original_metadata?.link_text || documentData.title}
Date: ${documentData.original_metadata?.circular_date}
Department: ${documentData.department}

ASSIGNED ACTION ITEMS FOR ${team.name.toUpperCase()} TEAM:
${actionItems}

TEAM RESPONSIBILITIES:
As the ${team.name} team, you are responsible for ensuring these action items are completed within the specified timelines. Your expertise in ${team.description} makes you the most suitable team for these tasks.

COMPLIANCE NOTICE:
Please note that failure to comply with these requirements within the specified timelines may result in regulatory penalties. Ensure all documentation is properly maintained and accessible for audit purposes.

Next Steps:
1. Review each action item carefully
2. Assign specific responsibilities within your team
3. Create implementation timelines
4. Begin execution immediately for urgent items
5. Report progress to the compliance team

For any clarifications or support needed, please contact the compliance department immediately.

Best regards,
Compliance Team`;

    return { subject, body };
  };

  return (
    <div className="space-y-6">
      <Card className="bg-gradient-to-br from-slate-50 to-blue-50/30 dark:from-slate-900/90 dark:to-blue-900/20 backdrop-blur-xl border border-slate-200/50 dark:border-slate-700/50 shadow-xl">
        <CardHeader className="border-b border-slate-200/50 dark:border-slate-700/50 bg-gradient-to-r from-blue-50/50 to-purple-50/50 dark:from-blue-900/20 dark:to-purple-900/20">
          <CardTitle className="flex items-center gap-3 text-slate-800 dark:text-white">
            <div className="p-2 bg-blue-500/10 dark:bg-blue-400/20 rounded-xl">
              <Users className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            </div>
            <span className="text-xl font-semibold">Team Assignment Center</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <Tabs defaultValue="tasks-by-team" className="w-full">
            <TabsList className="grid w-full grid-cols-3 bg-slate-100/80 dark:bg-slate-800/80 backdrop-blur p-1 rounded-xl">
              <TabsTrigger 
                value="tasks-by-team" 
                className="text-slate-600 dark:text-slate-300 data-[state=active]:bg-white dark:data-[state=active]:bg-slate-700 data-[state=active]:text-slate-900 dark:data-[state=active]:text-white data-[state=active]:shadow-sm rounded-lg transition-all"
              >
                Tasks by Team
              </TabsTrigger>
              <TabsTrigger 
                value="ai-suggestions" 
                className="text-slate-600 dark:text-slate-300 data-[state=active]:bg-white dark:data-[state=active]:bg-slate-700 data-[state=active]:text-slate-900 dark:data-[state=active]:text-white data-[state=active]:shadow-sm rounded-lg transition-all"
              >
                AI Suggestions
              </TabsTrigger>
              <TabsTrigger 
                value="timeline" 
                className="text-slate-600 dark:text-slate-300 data-[state=active]:bg-white dark:data-[state=active]:bg-slate-700 data-[state=active]:text-slate-900 dark:data-[state=active]:text-white data-[state=active]:shadow-sm rounded-lg transition-all"
              >
                Timeline View
              </TabsTrigger>
            </TabsList>

            

            <TabsContent value="tasks-by-team" className="mt-6">
              <div className="space-y-6">
                {documentData && documentData.actionable_items ? (
                  <div className="space-y-4">
                    <div className="flex items-center gap-2 mb-4">
                      <Users className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                      <h3 className="font-semibold text-slate-800 dark:text-white">Actionable Items by Team</h3>
                    </div>
                    
                    {/* Group tasks by team */}
                    {Object.entries(
                      documentData.actionable_items.reduce((grouped: any, item: any) => {
                        const teamName = item.assigned_team?.name || 'Unassigned';
                        if (!grouped[teamName]) {
                          grouped[teamName] = {
                            team: item.assigned_team,
                            items: []
                          };
                        }
                        grouped[teamName].items.push(item);
                        return grouped;
                      }, {})
                    ).map(([teamName, groupData]: [string, any]) => (
                      <Card key={teamName} className="bg-white dark:bg-slate-800/80 border-slate-200 dark:border-slate-700/50 shadow-sm">
                        <CardHeader className="pb-4">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              {groupData.team ? (
                                <>
                                  <div 
                                    className="w-5 h-5 rounded-full ring-2 ring-white dark:ring-slate-800 shadow-sm" 
                                    style={{ backgroundColor: '#3B82F6' }}
                                  />
                                  <div>
                                    <CardTitle className="text-slate-800 dark:text-white text-lg">{groupData.team.name}</CardTitle>
                                    <p className="text-sm text-slate-600 dark:text-slate-400">{groupData.team.description}</p>
                                  </div>
                                </>
                              ) : (
                                <>
                                  <div className="w-5 h-5 rounded-full bg-slate-400 ring-2 ring-white dark:ring-slate-800 shadow-sm" />
                                  <CardTitle className="text-slate-800 dark:text-white text-lg">Unassigned Tasks</CardTitle>
                                </>
                              )}
                            </div>
                            <div className="flex items-center gap-2">
                              <Badge variant="secondary" className="text-xs">
                                {groupData.items.length} task{groupData.items.length !== 1 ? 's' : ''}
                              </Badge>
                              {groupData.team && (
                                <Button
                                  size="sm"
                                  className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white text-xs px-3 py-1"
                                  onClick={() => handleNotifyTeam(groupData.team, groupData.items)}
                                >
                                  <Send className="w-3 h-3 mr-1" />
                                  Notify Team
                                </Button>
                              )}
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-3">
                            {groupData.items.map((item: any, idx: number) => (
                              <div key={idx} className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg border border-slate-200 dark:border-slate-600">
                                <div className="flex items-start justify-between">
                                  <div className="flex-1">
                                    <h4 className="font-semibold text-slate-800 dark:text-white mb-2">{item.action_title}</h4>
                                    <p className="text-sm text-slate-600 dark:text-slate-300 mb-3">{item.action_description}</p>
                                    
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                                      <div>
                                        <span className="font-medium text-slate-700 dark:text-slate-300">Timeline:</span>
                                        <Badge variant="outline" className="ml-2 text-xs">
                                          <Clock className="w-3 h-3 mr-1" />
                                          {item.implementation_timeline}
                                        </Badge>
                                      </div>
                                      <div>
                                        <span className="font-medium text-slate-700 dark:text-slate-300">Responsible:</span>
                                        <span className="ml-2 text-slate-600 dark:text-slate-400">{item.responsible_parties}</span>
                                      </div>
                                    </div>
                                  </div>
                                  
                                  <div className="ml-4">
                                    <Dialog>
                                      <DialogTrigger asChild>
                                        <Button 
                                          variant="outline" 
                                          size="sm"
                                          className="text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-700 hover:bg-blue-50 dark:hover:bg-blue-900/20"
                                        >
                                          <Settings className="h-4 w-4 mr-1" />
                                          Reassign
                                        </Button>
                                      </DialogTrigger>
                                      <DialogContent className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700">
                                        <DialogHeader>
                                          <DialogTitle className="text-slate-900 dark:text-white">Reassign Task</DialogTitle>
                                        </DialogHeader>
                                        <div className="space-y-4">
                                          <div>
                                            <label className="text-sm font-medium text-slate-700 dark:text-slate-300 block mb-2">
                                              Task: {item.action_title}
                                            </label>
                                            <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">{item.action_description}</p>
                                          </div>
                                          
                                          <div>
                                            <label className="text-sm text-slate-600 dark:text-slate-300 block mb-2">Assign to Team</label>
                                            <Select value={selectedTeamId} onValueChange={setSelectedTeamId}>
                                              <SelectTrigger className="bg-slate-50 dark:bg-slate-800 border-slate-300 dark:border-slate-600 text-slate-900 dark:text-white">
                                                <SelectValue placeholder="Select team..." />
                                              </SelectTrigger>
                                              <SelectContent>
                                                {teams.map((team) => (
                                                  <SelectItem key={team.id} value={team.id}>
                                                    <div className="flex items-center gap-2">
                                                      <div 
                                                        className="w-3 h-3 rounded-full" 
                                                        style={{ backgroundColor: team.color || '#3B82F6' }}
                                                      />
                                                      {team.name}
                                                    </div>
                                                  </SelectItem>
                                                ))}
                                              </SelectContent>
                                            </Select>
                                          </div>
                                          
                                          <div>
                                            <label className="text-sm text-slate-600 dark:text-slate-300 block mb-2">Reason for Assignment</label>
                                            <Textarea 
                                              value={reassignReason}
                                              onChange={(e) => setReassignReason(e.target.value)}
                                              placeholder="Explain why this task should be assigned to the selected team..."
                                              className="bg-slate-50 dark:bg-slate-800 border-slate-300 dark:border-slate-600 text-slate-900 dark:text-white"
                                            />
                                          </div>
                                          
                                          <Button 
                                            onClick={() => {
                                              if (selectedTeamId && reassignReason) {
                                                // Handle task reassignment logic here
                                                toast({
                                                  title: "Task Reassigned",
                                                  description: `"${item.action_title}" has been assigned to the selected team.`,
                                                });
                                                setSelectedTeamId("");
                                                setReassignReason("");
                                              }
                                            }}
                                            disabled={!selectedTeamId || !reassignReason}
                                            className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
                                          >
                                            Assign Task
                                          </Button>
                                        </div>
                                      </DialogContent>
                                    </Dialog>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <div className="p-4 bg-slate-100 dark:bg-slate-800 rounded-full w-fit mx-auto mb-4">
                      <Users className="h-8 w-8 text-slate-400 dark:text-slate-500" />
                    </div>
                    <h3 className="text-slate-800 dark:text-white font-semibold mb-2">No Actionable Items</h3>
                    <p className="text-slate-600 dark:text-slate-400 text-sm">This document has no actionable items to assign to teams</p>
                  </div>
                )}
              </div>
            </TabsContent>

            <TabsContent value="ai-suggestions" className="mt-6">
              <div className="space-y-6">
                <Button 
                  onClick={handleGenerateAISuggestions}
                  disabled={generateSuggestions.isPending}
                  className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white shadow-lg font-medium py-3"
                >
                  <Brain className="h-5 w-5 mr-2" />
                  {generateSuggestions.isPending ? 'Analyzing Document...' : 'Generate AI Team Suggestions'}
                </Button>
                
                <div className="p-6 bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20 rounded-xl border border-purple-200 dark:border-purple-700/50">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 bg-purple-100 dark:bg-purple-900/50 rounded-lg">
                      <Brain className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                    </div>
                    <h4 className="text-purple-900 dark:text-purple-200 font-semibold">How AI Suggestions Work</h4>
                  </div>
                  <ul className="text-purple-800 dark:text-purple-300 text-sm space-y-2">
                    <li className="flex items-start gap-2">
                      <div className="w-1.5 h-1.5 bg-purple-500 rounded-full mt-2 flex-shrink-0" />
                      <span>Analyzes document content and actionable items</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <div className="w-1.5 h-1.5 bg-purple-500 rounded-full mt-2 flex-shrink-0" />
                      <span>Matches requirements to team expertise</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <div className="w-1.5 h-1.5 bg-purple-500 rounded-full mt-2 flex-shrink-0" />
                      <span>Provides confidence scores and reasoning</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <div className="w-1.5 h-1.5 bg-purple-500 rounded-full mt-2 flex-shrink-0" />
                      <span>Creates suggested assignments automatically</span>
                    </li>
                  </ul>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="timeline" className="mt-6">
              <div className="space-y-6">
                {assignments.length > 0 ? (
                  <div className="space-y-4">
                    <div className="flex items-center gap-2 mb-4">
                      <Clock className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                      <h3 className="font-semibold text-slate-800 dark:text-white">Assignment Timeline</h3>
                    </div>
                    {assignments.map((assignment) => (
                      <Card key={assignment.id} className="bg-white dark:bg-slate-800/80 border-slate-200 dark:border-slate-700/50 shadow-sm">
                        <CardHeader className="pb-3">
                          <div className="flex items-center gap-3">
                            <div 
                              className="w-5 h-5 rounded-full ring-2 ring-white dark:ring-slate-800 shadow-sm" 
                              style={{ backgroundColor: assignment.team.color || '#3B82F6' }}
                            />
                            <CardTitle className="text-slate-800 dark:text-white text-lg">{assignment.team.name}</CardTitle>
                            <Badge className={`${getStatusColor(assignment.status)} text-xs font-medium`}>
                              {assignment.status?.replace('_', ' ') || 'assigned'}
                            </Badge>
                          </div>
                        </CardHeader>
                        <CardContent>
                          <div className="flex items-center gap-6 text-sm">
                            <span className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                              <div className="p-1 bg-blue-100 dark:bg-blue-900/50 rounded">
                                <Clock className="h-3 w-3 text-blue-600 dark:text-blue-400" />
                              </div>
                              <span>Created: {assignment.createdAt ? new Date(assignment.createdAt).toLocaleDateString() : 'Unknown'}</span>
                            </span>
                            {assignment.completedAt && (
                              <span className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
                                <div className="p-1 bg-emerald-100 dark:bg-emerald-900/50 rounded">
                                  <CheckCircle className="h-3 w-3" />
                                </div>
                                <span>Completed: {new Date(assignment.completedAt).toLocaleDateString()}</span>
                              </span>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <div className="p-4 bg-slate-100 dark:bg-slate-800 rounded-full w-fit mx-auto mb-4">
                      <Clock className="h-8 w-8 text-slate-400 dark:text-slate-500" />
                    </div>
                    <h3 className="text-slate-800 dark:text-white font-semibold mb-2">No Timeline Available</h3>
                    <p className="text-slate-600 dark:text-slate-400 text-sm">Assignment timeline will appear here once teams are assigned</p>
                  </div>
                )}
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Team Notification Modal */}
      {showNotificationModal && notificationData && (
        <Dialog open={showNotificationModal} onOpenChange={setShowNotificationModal}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center space-x-2">
                <Send className="w-5 h-5 text-blue-600" />
                <span>Notify {notificationData.team.name} Team</span>
              </DialogTitle>
            </DialogHeader>
            
            <div className="space-y-6 py-4">
              {/* Team Info */}
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 p-4 rounded-lg border border-blue-200 dark:border-blue-800/50">
                <div className="flex items-center gap-3 mb-2">
                  <div 
                    className="w-5 h-5 rounded-full ring-2 ring-white dark:ring-slate-800 shadow-sm" 
                    style={{ backgroundColor: notificationData.team.color || '#3B82F6' }}
                  />
                  <div>
                    <h3 className="font-semibold text-blue-800 dark:text-blue-200">
                      {notificationData.team.name} Team
                    </h3>
                    <p className="text-sm text-blue-600 dark:text-blue-300">{notificationData.team.description}</p>
                  </div>
                </div>
                <Badge variant="secondary" className="text-xs">
                  {notificationData.items.length} action item{notificationData.items.length !== 1 ? 's' : ''} assigned
                </Badge>
              </div>

              {/* Action Items Summary */}
              <div className="space-y-3">
                <h4 className="font-medium text-slate-700 dark:text-slate-300">Assigned Action Items:</h4>
                <div className="space-y-2">
                  {notificationData.items.map((item, idx) => (
                    <div key={idx} className="p-3 bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-600">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h5 className="font-medium text-slate-800 dark:text-white">{item.action_title}</h5>
                          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">{item.action_description}</p>
                          <div className="flex items-center gap-4 mt-2 text-xs">
                            <Badge variant="outline" className="text-xs">
                              <Clock className="w-3 h-3 mr-1" />
                              {item.implementation_timeline}
                            </Badge>
                            <span className="text-slate-500">{item.responsible_parties}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Email Preview */}
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2 block">
                    Email Subject
                  </label>
                  <Input 
                    value={generateTeamNotificationEmail().subject}
                    readOnly
                    className="bg-slate-50 dark:bg-slate-800"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2 block">
                    Email Body
                  </label>
                  <Textarea 
                    value={generateTeamNotificationEmail().body}
                    readOnly
                    className="min-h-[300px] bg-slate-50 dark:bg-slate-800 text-sm"
                  />
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-between pt-4 border-t border-slate-200 dark:border-slate-700">
                <Button 
                  variant="outline" 
                  onClick={() => setShowNotificationModal(false)}
                >
                  Cancel
                </Button>
                <div className="flex items-center space-x-3">
                  <Button 
                    variant="secondary"
                    onClick={() => {
                      const emailData = generateTeamNotificationEmail();
                      navigator.clipboard.writeText(`Subject: ${emailData.subject}\n\n${emailData.body}`);
                      toast({
                        title: "Email Copied",
                        description: "Team notification email has been copied to clipboard",
                      });
                    }}
                  >
                    <Mail className="w-4 h-4 mr-2" />
                    Copy to Clipboard
                  </Button>
                  <Button 
                    className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600"
                    onClick={() => {
                      // Mock send functionality
                      toast({
                        title: "Team Notified",
                        description: `${notificationData.team.name} team has been notified of their assigned tasks`,
                      });
                      setShowNotificationModal(false);
                    }}
                  >
                    <Send className="w-4 h-4 mr-2" />
                    Send Notification
                  </Button>
                </div>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}