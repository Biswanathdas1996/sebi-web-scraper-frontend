import {
  teams,
  documents,
  documentAssignments,
  assignmentTimeline,
  actionableItems,
  itemAssignments,
  type Team,
  type InsertTeam,
  type Document,
  type InsertDocument,
  type DocumentAssignment,
  type InsertDocumentAssignment,
  type AssignmentTimeline,
  type InsertAssignmentTimeline,
  type ActionableItem,
  type InsertActionableItem,
  type ItemAssignment,
  type InsertItemAssignment,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and } from "drizzle-orm";

export interface IStorage {
  // Team management
  getTeams(): Promise<Team[]>;
  createTeam(team: InsertTeam): Promise<Team>;
  updateTeam(id: string, team: Partial<InsertTeam>): Promise<Team>;
  
  // Document management
  getDocument(id: string): Promise<Document | undefined>;
  createDocument(document: InsertDocument): Promise<Document>;
  getDocumentsByWorkflow(workflowId: string): Promise<Document[]>;
  
  // Assignment management
  getDocumentAssignments(documentId: string): Promise<(DocumentAssignment & { team: Team })[]>;
  createDocumentAssignment(assignment: InsertDocumentAssignment): Promise<DocumentAssignment>;
  updateAssignmentStatus(id: string, status: string, completedBy?: string): Promise<DocumentAssignment>;
  reassignToTeam(assignmentId: string, newTeamId: string, reason: string, performedBy: string): Promise<DocumentAssignment>;
  
  // Timeline management
  getAssignmentTimeline(assignmentId: string): Promise<AssignmentTimeline[]>;
  addTimelineEntry(entry: InsertAssignmentTimeline): Promise<AssignmentTimeline>;
  
  // Actionable items management
  getActionableItems(documentId: string): Promise<ActionableItem[]>;
  createActionableItems(items: InsertActionableItem[]): Promise<ActionableItem[]>;
  assignItemToTeam(itemId: string, teamId: string, assignedBy: string): Promise<ItemAssignment>;
  getItemAssignments(actionableItemId: string): Promise<(ItemAssignment & { team: Team })[]>;
  
  // AI suggestions
  generateTeamSuggestions(documentData: any): Promise<Array<{ teamType: string; reason: string; confidence: number }>>;
}

export class DatabaseStorage implements IStorage {
  // Team management
  async getTeams(): Promise<Team[]> {
    return await db.select().from(teams).where(eq(teams.isActive, true)).orderBy(teams.name);
  }

  async createTeam(team: InsertTeam): Promise<Team> {
    const [newTeam] = await db.insert(teams).values(team).returning();
    return newTeam;
  }

  async updateTeam(id: string, team: Partial<InsertTeam>): Promise<Team> {
    const [updatedTeam] = await db
      .update(teams)
      .set({ ...team, updatedAt: new Date() })
      .where(eq(teams.id, id))
      .returning();
    return updatedTeam;
  }

  // Document management
  async getDocument(id: string): Promise<Document | undefined> {
    const [document] = await db.select().from(documents).where(eq(documents.id, id));
    return document;
  }

  async createDocument(document: InsertDocument): Promise<Document> {
    const [newDocument] = await db.insert(documents).values(document).returning();
    return newDocument;
  }

  async getDocumentsByWorkflow(workflowId: string): Promise<Document[]> {
    return await db.select().from(documents).where(eq(documents.workflowId, workflowId));
  }

  // Assignment management
  async getDocumentAssignments(documentId: string): Promise<(DocumentAssignment & { team: Team })[]> {
    return await db
      .select({
        id: documentAssignments.id,
        documentId: documentAssignments.documentId,
        teamId: documentAssignments.teamId,
        status: documentAssignments.status,
        priority: documentAssignments.priority,
        assignedBy: documentAssignments.assignedBy,
        aiSuggestionReason: documentAssignments.aiSuggestionReason,
        dueDate: documentAssignments.dueDate,
        completedAt: documentAssignments.completedAt,
        notes: documentAssignments.notes,
        createdAt: documentAssignments.createdAt,
        updatedAt: documentAssignments.updatedAt,
        team: teams,
      })
      .from(documentAssignments)
      .innerJoin(teams, eq(documentAssignments.teamId, teams.id))
      .where(eq(documentAssignments.documentId, documentId))
      .orderBy(desc(documentAssignments.createdAt));
  }

  async createDocumentAssignment(assignment: InsertDocumentAssignment): Promise<DocumentAssignment> {
    const [newAssignment] = await db.insert(documentAssignments).values(assignment).returning();
    
    // Add timeline entry
    await this.addTimelineEntry({
      assignmentId: newAssignment.id,
      action: assignment.status === 'ai_suggested' ? 'ai_suggested' : 'assigned',
      toTeamId: assignment.teamId,
      performedBy: assignment.assignedBy || 'system',
      reason: assignment.aiSuggestionReason || 'Manual assignment',
    });
    
    return newAssignment;
  }

  async updateAssignmentStatus(id: string, status: string, completedBy?: string): Promise<DocumentAssignment> {
    const updateData: any = { 
      status,
      updatedAt: new Date() 
    };
    
    if (status === 'completed') {
      updateData.completedAt = new Date();
    }

    const [updatedAssignment] = await db
      .update(documentAssignments)
      .set(updateData)
      .where(eq(documentAssignments.id, id))
      .returning();

    // Add timeline entry
    await this.addTimelineEntry({
      assignmentId: id,
      action: status,
      performedBy: completedBy || 'system',
      reason: `Status updated to ${status}`,
    });

    return updatedAssignment;
  }

  async reassignToTeam(assignmentId: string, newTeamId: string, reason: string, performedBy: string): Promise<DocumentAssignment> {
    // Get current assignment to track old team
    const [currentAssignment] = await db.select().from(documentAssignments).where(eq(documentAssignments.id, assignmentId));
    
    const [updatedAssignment] = await db
      .update(documentAssignments)
      .set({ 
        teamId: newTeamId, 
        status: 'reassigned',
        updatedAt: new Date() 
      })
      .where(eq(documentAssignments.id, assignmentId))
      .returning();

    // Add timeline entry for reassignment
    await this.addTimelineEntry({
      assignmentId,
      action: 'reassigned',
      fromTeamId: currentAssignment.teamId,
      toTeamId: newTeamId,
      performedBy,
      reason,
    });

    return updatedAssignment;
  }

  // Timeline management
  async getAssignmentTimeline(assignmentId: string): Promise<AssignmentTimeline[]> {
    return await db
      .select()
      .from(assignmentTimeline)
      .where(eq(assignmentTimeline.assignmentId, assignmentId))
      .orderBy(desc(assignmentTimeline.createdAt));
  }

  async addTimelineEntry(entry: InsertAssignmentTimeline): Promise<AssignmentTimeline> {
    const [newEntry] = await db.insert(assignmentTimeline).values(entry).returning();
    return newEntry;
  }

  // Actionable items management
  async getActionableItems(documentId: string): Promise<ActionableItem[]> {
    return await db.select().from(actionableItems).where(eq(actionableItems.documentId, documentId));
  }

  async createActionableItems(items: InsertActionableItem[]): Promise<ActionableItem[]> {
    return await db.insert(actionableItems).values(items).returning();
  }

  async assignItemToTeam(itemId: string, teamId: string, assignedBy: string): Promise<ItemAssignment> {
    const [assignment] = await db.insert(itemAssignments).values({
      actionableItemId: itemId,
      teamId,
      assignedBy,
      status: 'assigned',
    }).returning();
    return assignment;
  }

  async getItemAssignments(actionableItemId: string): Promise<(ItemAssignment & { team: Team })[]> {
    return await db
      .select({
        id: itemAssignments.id,
        actionableItemId: itemAssignments.actionableItemId,
        teamId: itemAssignments.teamId,
        status: itemAssignments.status,
        assignedBy: itemAssignments.assignedBy,
        dueDate: itemAssignments.dueDate,
        completedAt: itemAssignments.completedAt,
        notes: itemAssignments.notes,
        createdAt: itemAssignments.createdAt,
        updatedAt: itemAssignments.updatedAt,
        team: teams,
      })
      .from(itemAssignments)
      .innerJoin(teams, eq(itemAssignments.teamId, teams.id))
      .where(eq(itemAssignments.actionableItemId, actionableItemId));
  }

  // AI suggestions
  async generateTeamSuggestions(documentData: any): Promise<Array<{ teamType: string; reason: string; confidence: number }>> {
    // Simple AI logic for team suggestions based on document content
    const suggestions = [];
    
    // Analyze actionable items and key clauses
    const actionableItems = documentData.actionable_items || [];
    const keyClauses = documentData.key_clauses || [];
    const summary = documentData.summary || '';
    
    // Legal & Compliance suggestions
    const complianceKeywords = ['regulation', 'compliance', 'penalty', 'legal', 'requirement', 'clause'];
    if (keyClauses.length > 0 || complianceKeywords.some(keyword => summary.toLowerCase().includes(keyword))) {
      suggestions.push({
        teamType: 'legal_compliance',
        reason: 'Document contains regulatory requirements and compliance clauses that need legal review',
        confidence: 0.9
      });
    }

    // Risk Management suggestions
    const riskKeywords = ['risk', 'consequence', 'impact', 'monitoring', 'assessment'];
    if (actionableItems.some((item: any) => item.non_compliance_consequences !== 'Not Specified') ||
        riskKeywords.some(keyword => summary.toLowerCase().includes(keyword))) {
      suggestions.push({
        teamType: 'risk_management',
        reason: 'Document involves risk assessment and consequence management',
        confidence: 0.85
      });
    }

    // Finance suggestions
    const financeKeywords = ['deposit', 'financial', 'fund', 'money', 'cost', 'fee'];
    if (financeKeywords.some(keyword => summary.toLowerCase().includes(keyword))) {
      suggestions.push({
        teamType: 'finance',
        reason: 'Document contains financial requirements and deposit-related obligations',
        confidence: 0.8
      });
    }

    // Operations suggestions
    const operationsKeywords = ['system', 'process', 'implementation', 'procedure', 'operation'];
    if (actionableItems.length > 0 && operationsKeywords.some(keyword => summary.toLowerCase().includes(keyword))) {
      suggestions.push({
        teamType: 'operations',
        reason: 'Document requires operational changes and system implementations',
        confidence: 0.75
      });
    }

    return suggestions.sort((a, b) => b.confidence - a.confidence);
  }
}

export const storage = new DatabaseStorage();
