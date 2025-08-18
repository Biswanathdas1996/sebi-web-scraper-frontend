import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import type { 
  Team, 
  DocumentAssignment, 
  InsertDocumentAssignment,
  AssignmentTimeline 
} from "@shared/schema";

export function useTeams() {
  return useQuery<Team[]>({
    queryKey: ["/api/teams"],
  });
}

export function useDocumentAssignments(documentId: string) {
  return useQuery<(DocumentAssignment & { team: Team })[]>({
    queryKey: ["/api/documents", documentId, "assignments"],
    enabled: !!documentId,
  });
}

export function useAssignmentTimeline(assignmentId: string) {
  return useQuery<AssignmentTimeline[]>({
    queryKey: ["/api/assignments", assignmentId, "timeline"],
    enabled: !!assignmentId,
  });
}

export function useCreateAssignment() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (assignment: InsertDocumentAssignment) => {
      const response = await apiRequest("POST", "/api/assignments", assignment);
      return await response.json();
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["/api/documents", variables.documentId, "assignments"]
      });
    },
  });
}

export function useUpdateAssignmentStatus() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ 
      assignmentId, 
      status, 
      completedBy 
    }: { 
      assignmentId: string; 
      status: string; 
      completedBy?: string; 
    }) => {
      const response = await apiRequest("PATCH", `/api/assignments/${assignmentId}/status`, { status, completedBy });
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["/api/documents"]
      });
    },
  });
}

export function useReassignToTeam() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({
      assignmentId,
      newTeamId,
      reason,
      performedBy
    }: {
      assignmentId: string;
      newTeamId: string;
      reason: string;
      performedBy: string;
    }) => {
      const response = await apiRequest("PATCH", `/api/assignments/${assignmentId}/reassign`, { newTeamId, reason, performedBy });
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["/api/documents"]
      });
    },
  });
}

export function useAISuggestions() {
  return useMutation({
    mutationFn: async (documentData: any) => {
      const response = await apiRequest("POST", "/api/documents/ai-suggestions", documentData);
      return await response.json();
    },
  });
}

export function useCreateDocument() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (document: any) => {
      const response = await apiRequest("POST", "/api/documents", document);
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["/api/documents"]
      });
    },
  });
}