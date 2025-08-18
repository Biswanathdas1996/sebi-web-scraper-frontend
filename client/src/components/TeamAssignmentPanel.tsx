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
  User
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

  return (
    <div className="space-y-6">
      <Card className="bg-white/5 backdrop-blur-md border-white/10">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-white">
            <Users className="h-5 w-5" />
            Team Assignment Center
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="assignments" className="w-full">
            <TabsList className="grid w-full grid-cols-3 bg-white/10">
              <TabsTrigger value="assignments" className="text-white data-[state=active]:bg-white/20">
                Current Assignments
              </TabsTrigger>
              <TabsTrigger value="ai-suggestions" className="text-white data-[state=active]:bg-white/20">
                AI Suggestions
              </TabsTrigger>
              <TabsTrigger value="timeline" className="text-white data-[state=active]:bg-white/20">
                Timeline View
              </TabsTrigger>
            </TabsList>

            <TabsContent value="assignments" className="mt-6">
              <div className="space-y-4">
                {/* Manual Assignment Section */}
                <div className="flex gap-3 p-4 bg-white/5 rounded-lg border border-white/10">
                  <Select value={selectedTeamId} onValueChange={setSelectedTeamId}>
                    <SelectTrigger className="flex-1 bg-white/10 border-white/20 text-white">
                      <SelectValue placeholder="Select team to assign..." />
                    </SelectTrigger>
                    <SelectContent>
                      {teams.map((team) => (
                        <SelectItem key={team.id} value={team.id}>
                          <div className="flex items-center gap-2">
                            <div 
                              className="w-3 h-3 rounded-full" 
                              style={{ backgroundColor: team.color }}
                            />
                            {team.name}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Button 
                    onClick={handleManualAssign}
                    disabled={!selectedTeamId || createAssignment.isPending}
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    <User className="h-4 w-4 mr-2" />
                    Assign Manually
                  </Button>
                </div>

                {/* Current Assignments */}
                <div className="space-y-3">
                  <AnimatePresence>
                    {assignments.map((assignment, index) => (
                      <motion.div
                        key={assignment.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        transition={{ delay: index * 0.1 }}
                        className="p-4 bg-white/5 rounded-lg border border-white/10 hover:bg-white/10 transition-all"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div 
                              className="w-4 h-4 rounded-full" 
                              style={{ backgroundColor: assignment.team.color || '#3B82F6' }}
                            />
                            <div>
                              <h4 className="text-white font-medium">{assignment.team.name}</h4>
                              <p className="text-gray-400 text-sm">{assignment.team.description}</p>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-2">
                            <Badge className={getPriorityColor(assignment.priority)}>
                              {assignment.priority || 'medium'}
                            </Badge>
                            <Badge className={getStatusColor(assignment.status)}>
                              {assignment.status?.replace('_', ' ') || 'unknown'}
                            </Badge>
                            
                            <Dialog>
                              <DialogTrigger asChild>
                                <Button variant="ghost" size="sm" className="text-white hover:bg-white/10">
                                  <Settings className="h-4 w-4" />
                                </Button>
                              </DialogTrigger>
                              <DialogContent className="bg-gray-900 border-gray-700">
                                <DialogHeader>
                                  <DialogTitle className="text-white">Manage Assignment</DialogTitle>
                                </DialogHeader>
                                <div className="space-y-4">
                                  <div>
                                    <label className="text-sm text-gray-300 block mb-2">Status</label>
                                    <Select 
                                      value={assignment.status || "assigned"} 
                                      onValueChange={(status) => handleStatusUpdate(assignment.id, status)}
                                    >
                                      <SelectTrigger className="bg-gray-800 border-gray-700 text-white">
                                        <SelectValue />
                                      </SelectTrigger>
                                      <SelectContent>
                                        <SelectItem value="assigned">Assigned</SelectItem>
                                        <SelectItem value="in_progress">In Progress</SelectItem>
                                        <SelectItem value="completed">Completed</SelectItem>
                                      </SelectContent>
                                    </Select>
                                  </div>
                                  
                                  <div>
                                    <label className="text-sm text-gray-300 block mb-2">Reassign to Team</label>
                                    <Select value={selectedTeamId} onValueChange={setSelectedTeamId}>
                                      <SelectTrigger className="bg-gray-800 border-gray-700 text-white">
                                        <SelectValue placeholder="Select new team..." />
                                      </SelectTrigger>
                                      <SelectContent>
                                        {teams.filter(t => t.id !== assignment.teamId).map((team) => (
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
                                    <label className="text-sm text-gray-300 block mb-2">Reason for Reassignment</label>
                                    <Textarea 
                                      value={reassignReason}
                                      onChange={(e) => setReassignReason(e.target.value)}
                                      placeholder="Explain why this assignment is being reassigned..."
                                      className="bg-gray-800 border-gray-700 text-white"
                                    />
                                  </div>
                                  
                                  <Button 
                                    onClick={() => handleReassign(assignment.id)}
                                    disabled={!selectedTeamId || !reassignReason || reassignToTeam.isPending}
                                    className="w-full bg-blue-600 hover:bg-blue-700"
                                  >
                                    Reassign Team
                                  </Button>
                                </div>
                              </DialogContent>
                            </Dialog>

                            <Dialog>
                              <DialogTrigger asChild>
                                <Button 
                                  variant="ghost" 
                                  size="sm" 
                                  className="text-white hover:bg-white/10"
                                  onClick={() => setSelectedAssignment(assignment.id)}
                                >
                                  <History className="h-4 w-4" />
                                </Button>
                              </DialogTrigger>
                              <DialogContent className="bg-gray-900 border-gray-700">
                                <DialogHeader>
                                  <DialogTitle className="text-white">Assignment Timeline</DialogTitle>
                                </DialogHeader>
                                <div className="space-y-3 max-h-96 overflow-y-auto">
                                  {timeline.map((entry, index) => (
                                    <div key={entry.id} className="flex gap-3 p-3 bg-gray-800 rounded-lg">
                                      <div className="w-2 h-2 rounded-full bg-blue-500 mt-2 flex-shrink-0" />
                                      <div className="flex-1">
                                        <p className="text-white font-medium">{entry.action}</p>
                                        <p className="text-gray-400 text-sm">{entry.reason}</p>
                                        <p className="text-gray-500 text-xs">
                                          {new Date(entry.createdAt).toLocaleString()}
                                        </p>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </DialogContent>
                            </Dialog>
                          </div>
                        </div>
                        
                        {assignment.aiSuggestionReason && (
                          <div className="mt-3 p-3 bg-purple-500/10 rounded-lg border border-purple-500/20">
                            <p className="text-purple-300 text-sm">
                              <Brain className="h-4 w-4 inline mr-2" />
                              AI Suggestion: {assignment.aiSuggestionReason}
                            </p>
                          </div>
                        )}
                      </motion.div>
                    ))}
                  </AnimatePresence>
                  
                  {assignments.length === 0 && (
                    <div className="text-center py-8 text-gray-400">
                      <Users className="h-12 w-12 mx-auto mb-3 opacity-50" />
                      <p>No team assignments yet</p>
                      <p className="text-sm">Use AI suggestions or assign teams manually</p>
                    </div>
                  )}
                </div>
              </div>
            </TabsContent>

            <TabsContent value="ai-suggestions" className="mt-6">
              <div className="space-y-4">
                <Button 
                  onClick={handleGenerateAISuggestions}
                  disabled={generateSuggestions.isPending}
                  className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700"
                >
                  <Brain className="h-4 w-4 mr-2" />
                  {generateSuggestions.isPending ? 'Analyzing Document...' : 'Generate AI Team Suggestions'}
                </Button>
                
                <div className="p-4 bg-purple-500/10 rounded-lg border border-purple-500/20">
                  <h4 className="text-purple-300 font-medium mb-2">How AI Suggestions Work</h4>
                  <ul className="text-purple-200 text-sm space-y-1">
                    <li>• Analyzes document content and actionable items</li>
                    <li>• Matches requirements to team expertise</li>
                    <li>• Provides confidence scores and reasoning</li>
                    <li>• Creates suggested assignments automatically</li>
                  </ul>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="timeline" className="mt-6">
              <div className="space-y-4">
                {assignments.length > 0 ? (
                  <div className="space-y-4">
                    {assignments.map((assignment) => (
                      <Card key={assignment.id} className="bg-white/5 border-white/10">
                        <CardHeader className="pb-3">
                          <div className="flex items-center gap-3">
                            <div 
                              className="w-4 h-4 rounded-full" 
                              style={{ backgroundColor: assignment.team.color || '#3B82F6' }}
                            />
                            <CardTitle className="text-white text-lg">{assignment.team.name}</CardTitle>
                            <Badge className={getStatusColor(assignment.status)}>
                              {assignment.status?.replace('_', ' ') || 'unknown'}
                            </Badge>
                          </div>
                        </CardHeader>
                        <CardContent>
                          <div className="flex items-center gap-4 text-sm text-gray-400">
                            <span className="flex items-center gap-1">
                              <Clock className="h-4 w-4" />
                              Created: {assignment.createdAt ? new Date(assignment.createdAt).toLocaleDateString() : 'Unknown'}
                            </span>
                            {assignment.completedAt && (
                              <span className="flex items-center gap-1">
                                <CheckCircle className="h-4 w-4" />
                                Completed: {new Date(assignment.completedAt).toLocaleDateString()}
                              </span>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-400">
                    <Clock className="h-12 w-12 mx-auto mb-3 opacity-50" />
                    <p>No assignment timeline available</p>
                  </div>
                )}
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}