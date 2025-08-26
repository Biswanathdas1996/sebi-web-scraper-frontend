import {
  teams,
  documents,
  documentAssignments,
  assignmentTimeline,
  actionableItems,
  itemAssignments,
  chatConversations,
  chatMessages,
  notificationTemplates,
  notificationRecipients,
  circularNotifications,
  notificationDeliveries,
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
  type ChatConversation,
  type InsertChatConversation,
  type ChatMessage,
  type InsertChatMessage,
  type NotificationTemplate,
  type InsertNotificationTemplate,
  type NotificationRecipient,
  type InsertNotificationRecipient,
  type CircularNotification,
  type InsertCircularNotification,
  type NotificationDelivery,
  type InsertNotificationDelivery,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, sql } from "drizzle-orm";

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
  
  // Database viewer methods
  getDatabaseStats(): Promise<{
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
  }>;
  getAllTeams(): Promise<Team[]>;
  getAllDocuments(): Promise<Document[]>;
  getAllAssignments(): Promise<Array<DocumentAssignment & { 
    document: { filename: string; title: string | null } | null; 
    team: { name: string; color: string | null } | null 
  }>>;
  getAllTimeline(): Promise<AssignmentTimeline[]>;
  getAllActionableItems(): Promise<Array<ActionableItem & { 
    document: { filename: string } | null
  }>>;
  getAllItemAssignments(): Promise<Array<ItemAssignment & { 
    actionableItem: { title: string } | null; 
    team: { name: string; color: string | null } | null
  }>>;
  
  // SEBI-specific table methods
  getAllSebiDocuments(): Promise<any[]>;
  getAllSebiActionableItems(): Promise<any[]>;
  getAllSebiAnalysisMetadata(): Promise<any[]>;
  getAllSebiKeyClauses(): Promise<any[]>;
  getAllSebiKeyMetrics(): Promise<any[]>;

  // Chat operations
  getChatConversations(): Promise<ChatConversation[]>;
  getChatConversation(id: string): Promise<ChatConversation | undefined>;
  createChatConversation(conversation: InsertChatConversation): Promise<ChatConversation>;
  updateChatConversation(id: string, conversation: Partial<InsertChatConversation>): Promise<ChatConversation | undefined>;
  deleteChatConversation(id: string): Promise<void>;
  
  getChatMessages(conversationId: string): Promise<ChatMessage[]>;
  createChatMessage(message: InsertChatMessage): Promise<ChatMessage>;

  // Notification operations
  getNotificationTemplates(): Promise<NotificationTemplate[]>;
  createNotificationTemplate(template: InsertNotificationTemplate): Promise<NotificationTemplate>;
  updateNotificationTemplate(id: string, template: Partial<InsertNotificationTemplate>): Promise<NotificationTemplate>;
  deleteNotificationTemplate(id: string): Promise<void>;

  getNotificationRecipients(): Promise<NotificationRecipient[]>;
  createNotificationRecipient(recipient: InsertNotificationRecipient): Promise<NotificationRecipient>;
  updateNotificationRecipient(id: string, recipient: Partial<InsertNotificationRecipient>): Promise<NotificationRecipient>;
  deleteNotificationRecipient(id: string): Promise<void>;

  getCircularNotifications(): Promise<CircularNotification[]>;
  getCircularNotification(id: string): Promise<CircularNotification | undefined>;
  createCircularNotification(notification: InsertCircularNotification): Promise<CircularNotification>;
  updateCircularNotificationStatus(id: string, status: string, metadata?: any): Promise<CircularNotification>;

  createNotificationDelivery(delivery: InsertNotificationDelivery): Promise<NotificationDelivery>;
  getNotificationDeliveries(notificationId: string): Promise<NotificationDelivery[]>;
  updateDeliveryStatus(id: string, status: string, failureReason?: string): Promise<NotificationDelivery>;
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

  // Database viewer methods
  async getDatabaseStats(): Promise<{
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
  }> {
    const [teamsCount] = await db.select({ count: sql<string>`count(*)` }).from(teams);
    const [documentsCount] = await db.select({ count: sql<string>`count(*)` }).from(documents);
    const [assignmentsCount] = await db.select({ count: sql<string>`count(*)` }).from(documentAssignments);
    const [timelineCount] = await db.select({ count: sql<string>`count(*)` }).from(assignmentTimeline);
    const [itemsCount] = await db.select({ count: sql<string>`count(*)` }).from(actionableItems);
    const [itemAssignmentsCount] = await db.select({ count: sql<string>`count(*)` }).from(itemAssignments);
    
    // SEBI table counts
    const sebiDocsResult = await db.execute(sql`SELECT count(*) as count FROM sebi_documents`);
    const sebiItemsResult = await db.execute(sql`SELECT count(*) as count FROM sebi_actionable_items`);
    const sebiMetadataResult = await db.execute(sql`SELECT count(*) as count FROM sebi_analysis_metadata`);
    const sebiClausesResult = await db.execute(sql`SELECT count(*) as count FROM sebi_key_clauses`);
    const sebiMetricsResult = await db.execute(sql`SELECT count(*) as count FROM sebi_key_metrics`);

    return {
      teams: parseInt(teamsCount.count, 10),
      documents: parseInt(documentsCount.count, 10),
      assignments: parseInt(assignmentsCount.count, 10),
      timeline_entries: parseInt(timelineCount.count, 10),
      actionable_items: parseInt(itemsCount.count, 10),
      item_assignments: parseInt(itemAssignmentsCount.count, 10),
      sebi_documents: parseInt((sebiDocsResult.rows[0] as any)?.count || '0', 10),
      sebi_actionable_items: parseInt((sebiItemsResult.rows[0] as any)?.count || '0', 10),
      sebi_analysis_metadata: parseInt((sebiMetadataResult.rows[0] as any)?.count || '0', 10),
      sebi_key_clauses: parseInt((sebiClausesResult.rows[0] as any)?.count || '0', 10),
      sebi_key_metrics: parseInt((sebiMetricsResult.rows[0] as any)?.count || '0', 10),
    };
  }

  async getAllTeams(): Promise<Team[]> {
    return await db.select().from(teams).orderBy(teams.createdAt);
  }

  async getAllDocuments(): Promise<Document[]> {
    return await db.select().from(documents).orderBy(documents.createdAt);
  }

  async getAllAssignments(): Promise<Array<DocumentAssignment & { 
    document: { filename: string; title: string | null } | null; 
    team: { name: string; color: string | null } | null 
  }>> {
    const result = await db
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
        document: {
          filename: documents.filename,
          title: documents.title,
        },
        team: {
          name: teams.name,
          color: teams.color,
        },
      })
      .from(documentAssignments)
      .leftJoin(documents, eq(documentAssignments.documentId, documents.id))
      .leftJoin(teams, eq(documentAssignments.teamId, teams.id))
      .orderBy(documentAssignments.createdAt);

    return result;
  }

  async getAllTimeline(): Promise<AssignmentTimeline[]> {
    return await db.select().from(assignmentTimeline).orderBy(assignmentTimeline.createdAt);
  }

  async getAllActionableItems(): Promise<Array<ActionableItem & { 
    document: { filename: string } | null
  }>> {
    const result = await db
      .select({
        id: actionableItems.id,
        documentId: actionableItems.documentId,
        title: actionableItems.title,
        description: actionableItems.description,
        responsibleParties: actionableItems.responsibleParties,
        implementationTimeline: actionableItems.implementationTimeline,
        complianceRequirements: actionableItems.complianceRequirements,
        documentationNeeded: actionableItems.documentationNeeded,
        monitoringMechanism: actionableItems.monitoringMechanism,
        nonComplianceConsequences: actionableItems.nonComplianceConsequences,
        priority: actionableItems.priority,
        isCompleted: actionableItems.isCompleted,
        createdAt: actionableItems.createdAt,
        document: {
          filename: documents.filename,
        },
      })
      .from(actionableItems)
      .leftJoin(documents, eq(actionableItems.documentId, documents.id))
      .orderBy(actionableItems.createdAt);

    return result;
  }

  async getAllItemAssignments(): Promise<Array<ItemAssignment & { 
    actionableItem: { title: string } | null; 
    team: { name: string; color: string | null } | null
  }>> {
    const result = await db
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
        actionableItem: {
          title: actionableItems.title,
        },
        team: {
          name: teams.name,
          color: teams.color,
        },
      })
      .from(itemAssignments)
      .leftJoin(actionableItems, eq(itemAssignments.actionableItemId, actionableItems.id))
      .leftJoin(teams, eq(itemAssignments.teamId, teams.id))
      .orderBy(itemAssignments.createdAt);

    return result;
  }

  // SEBI-specific table methods
  async getAllSebiDocuments(): Promise<any[]> {
    const result = await db.execute(sql`SELECT * FROM sebi_documents ORDER BY created_at`);
    return result.rows;
  }

  async getAllSebiActionableItems(): Promise<any[]> {
    const result = await db.execute(sql`SELECT * FROM sebi_actionable_items ORDER BY created_at`);
    return result.rows;
  }

  async getAllSebiAnalysisMetadata(): Promise<any[]> {
    const result = await db.execute(sql`SELECT * FROM sebi_analysis_metadata ORDER BY created_at`);
    return result.rows;
  }

  async getAllSebiKeyClauses(): Promise<any[]> {
    const result = await db.execute(sql`SELECT * FROM sebi_key_clauses ORDER BY created_at`);
    return result.rows;
  }

  async getAllSebiKeyMetrics(): Promise<any[]> {
    const result = await db.execute(sql`SELECT * FROM sebi_key_metrics ORDER BY created_at`);
    return result.rows;
  }

  // Chat operations
  async getChatConversations(): Promise<ChatConversation[]> {
    return await db.select().from(chatConversations).orderBy(desc(chatConversations.updatedAt));
  }

  async getChatConversation(id: string): Promise<ChatConversation | undefined> {
    const [conversation] = await db.select().from(chatConversations).where(eq(chatConversations.id, id));
    return conversation;
  }

  async createChatConversation(conversation: InsertChatConversation): Promise<ChatConversation> {
    const [newConversation] = await db.insert(chatConversations).values(conversation).returning();
    return newConversation;
  }

  async updateChatConversation(id: string, conversation: Partial<InsertChatConversation>): Promise<ChatConversation | undefined> {
    const [updatedConversation] = await db
      .update(chatConversations)
      .set({ ...conversation, updatedAt: new Date() })
      .where(eq(chatConversations.id, id))
      .returning();
    return updatedConversation;
  }

  async deleteChatConversation(id: string): Promise<void> {
    await db.delete(chatConversations).where(eq(chatConversations.id, id));
  }

  async getChatMessages(conversationId: string): Promise<ChatMessage[]> {
    return await db
      .select()
      .from(chatMessages)
      .where(eq(chatMessages.conversationId, conversationId))
      .orderBy(chatMessages.timestamp);
  }

  async createChatMessage(message: InsertChatMessage): Promise<ChatMessage> {
    const [newMessage] = await db.insert(chatMessages).values(message).returning();
    return newMessage;
  }

  // Notification Templates
  async getNotificationTemplates(): Promise<NotificationTemplate[]> {
    const result = await db.execute(sql`
      SELECT * FROM notification_templates 
      ORDER BY created_at DESC
    `);
    return result.rows as NotificationTemplate[];
  }

  async createNotificationTemplate(template: InsertNotificationTemplate): Promise<NotificationTemplate> {
    const [newTemplate] = await db.insert(notificationTemplates).values(template).returning();
    return newTemplate;
  }

  async updateNotificationTemplate(id: string, template: Partial<InsertNotificationTemplate>): Promise<NotificationTemplate> {
    const [updatedTemplate] = await db
      .update(notificationTemplates)
      .set({ ...template, updatedAt: new Date() })
      .where(eq(notificationTemplates.id, id))
      .returning();
    return updatedTemplate;
  }

  async deleteNotificationTemplate(id: string): Promise<void> {
    await db.delete(notificationTemplates).where(eq(notificationTemplates.id, id));
  }

  // Notification Recipients
  async getNotificationRecipients(): Promise<NotificationRecipient[]> {
    const result = await db.execute(sql`
      SELECT * FROM notification_recipients 
      WHERE is_active = true 
      ORDER BY name
    `);
    return result.rows as NotificationRecipient[];
  }

  async createNotificationRecipient(recipient: InsertNotificationRecipient): Promise<NotificationRecipient> {
    const [newRecipient] = await db.insert(notificationRecipients).values(recipient).returning();
    return newRecipient;
  }

  async updateNotificationRecipient(id: string, recipient: Partial<InsertNotificationRecipient>): Promise<NotificationRecipient> {
    const [updatedRecipient] = await db
      .update(notificationRecipients)
      .set({ ...recipient, updatedAt: new Date() })
      .where(eq(notificationRecipients.id, id))
      .returning();
    return updatedRecipient;
  }

  async deleteNotificationRecipient(id: string): Promise<void> {
    await db
      .update(notificationRecipients)
      .set({ isActive: false, updatedAt: new Date() })
      .where(eq(notificationRecipients.id, id));
  }

  // Circular Notifications
  async getCircularNotifications(): Promise<CircularNotification[]> {
    const result = await db.execute(sql`
      SELECT * FROM circular_notifications 
      ORDER BY created_at DESC
    `);
    return result.rows as CircularNotification[];
  }

  async getCircularNotification(id: string): Promise<CircularNotification | undefined> {
    const [notification] = await db
      .select()
      .from(circularNotifications)
      .where(eq(circularNotifications.id, id));
    return notification;
  }

  async createCircularNotification(notification: InsertCircularNotification): Promise<CircularNotification> {
    const [newNotification] = await db.insert(circularNotifications).values(notification).returning();
    return newNotification;
  }

  async updateCircularNotificationStatus(id: string, status: string, metadata?: any): Promise<CircularNotification> {
    const updateData: any = { 
      status, 
      updatedAt: new Date() 
    };
    
    if (status === 'sent') {
      updateData.sentAt = new Date();
    }
    
    if (metadata) {
      updateData.metadata = metadata;
    }

    const [updatedNotification] = await db
      .update(circularNotifications)
      .set(updateData)
      .where(eq(circularNotifications.id, id))
      .returning();
    return updatedNotification;
  }

  // Notification Deliveries
  async createNotificationDelivery(delivery: InsertNotificationDelivery): Promise<NotificationDelivery> {
    const [newDelivery] = await db.insert(notificationDeliveries).values(delivery).returning();
    return newDelivery;
  }

  async getNotificationDeliveries(notificationId: string): Promise<NotificationDelivery[]> {
    return await db
      .select()
      .from(notificationDeliveries)
      .where(eq(notificationDeliveries.notificationId, notificationId))
      .orderBy(desc(notificationDeliveries.createdAt));
  }

  async updateDeliveryStatus(id: string, status: string, failureReason?: string): Promise<NotificationDelivery> {
    const updateData: any = { status };
    
    if (status === 'delivered') {
      updateData.deliveredAt = new Date();
    }
    
    if (failureReason) {
      updateData.failureReason = failureReason;
    }

    const [updatedDelivery] = await db
      .update(notificationDeliveries)
      .set(updateData)
      .where(eq(notificationDeliveries.id, id))
      .returning();
    return updatedDelivery;
  }
}

export const storage = new DatabaseStorage();
