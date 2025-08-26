import { z } from "zod";
import { sql } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  pgEnum,
  uuid,
  boolean,
  integer,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";

// Workflow trigger request schema
export const triggerWorkflowSchema = z.object({
  page_numbers: z.array(z.number().positive()).optional(),
  download_folder: z.string().optional(),
  save_results: z.boolean().optional().default(true),
});

// Task status response schema
export const taskStatusSchema = z.object({
  task_id: z.string(),
  status: z.enum(["initiated", "running", "completed", "failed"]),
  workflow_id: z.string().optional(),
  duration: z.string().optional(),
  final_status: z.enum(["SUCCESS", "COMPLETED_WITH_ERRORS", "FAILED"]).optional(),
  errors: z.array(z.string()).optional(),
  started_at: z.string().optional(),
  completed_at: z.string().optional(),
  page_numbers: z.array(z.number()).optional(),
  download_folder: z.string().optional(),
  results: z.object({
    scraping_summary: z.object({
      pages_processed: z.number(),
      files_downloaded: z.number(),
      links_found: z.number(),
    }).optional(),
    processing_summary: z.object({
      files_processed: z.number(),
      total_files: z.number(),
    }).optional(),
    analysis_summary: z.object({
      documents_analyzed: z.number(),
      successful_analyses: z.number(),
      failed_analyses: z.number(),
    }).optional(),
  }).optional(),
});

// API health response schema
export const apiHealthSchema = z.object({
  message: z.string(),
  version: z.string(),
  langsmith_enabled: z.boolean(),
  timestamp: z.string(),
});

// Scraping metadata schema
export const scrapingMetadataSchema = z.object({
  workflow_id: z.string(),
  timestamp: z.string(),
  pages_processed: z.array(z.number()),
  total_links: z.number(),
  total_downloaded_files: z.number(),
  successful_downloads: z.number(),
  failed_downloads: z.number(),
  download_folder: z.string(),
  scraping_details: z.array(z.object({
    page_number: z.number(),
    url: z.string(),
    links_found: z.number(),
    links_downloaded: z.number(),
    failed_links: z.number(),
    processing_time: z.string(),
  })),
  files: z.array(z.object({
    filename: z.string(),
    original_url: z.string(),
    file_size: z.number(),
    download_status: z.string(),
  })),
});

// Analysis results schema
export const analysisResultsSchema = z.object({
  workflow_id: z.string(),
  analysis_timestamp: z.string(),
  total_documents: z.number(),
  successfully_analyzed: z.number(),
  failed_analysis: z.number(),
  processing_summary: z.object({
    total_processing_time: z.string(),
    average_time_per_document: z.string(),
  }),
  documents: z.array(z.object({
    filename: z.string(),
    file_path: z.string(),
    analysis_status: z.string(),
    processing_time: z.string(),
    content_summary: z.string(),
    key_topics: z.array(z.string()),
    document_type: z.string(),
    publication_year: z.string(),
    page_count: z.number(),
    language: z.string(),
    classification: z.object({
      category: z.string(),
      subcategory: z.string(),
      confidence_score: z.number(),
    }),
    metadata: z.object({
      author: z.string(),
      creation_date: z.string(),
      file_size: z.number(),
      pdf_version: z.string(),
    }),
  })),
  failed_documents: z.array(z.object({
    filename: z.string(),
    error: z.string(),
    error_type: z.string(),
  })),
  analysis_statistics: z.object({
    document_types: z.record(z.number()),
    categories: z.record(z.number()),
  }),
});

// Task list response schema
export const taskListSchema = z.object({
  message: z.string(),
  timestamp: z.string(),
  tasks: z.array(taskStatusSchema),
});

export type TriggerWorkflowRequest = z.infer<typeof triggerWorkflowSchema>;
export type TaskStatus = z.infer<typeof taskStatusSchema>;
export type ApiHealth = z.infer<typeof apiHealthSchema>;
export type ScrapingMetadata = z.infer<typeof scrapingMetadataSchema>;
export type AnalysisResults = z.infer<typeof analysisResultsSchema>;
// Wrapper schemas for API responses
export const scrapingMetadataResponseSchema = z.object({
  message: z.string(),
  file_path: z.string(),
  timestamp: z.string(),
  data: scrapingMetadataSchema,
});

export const analysisResultsResponseSchema = z.object({
  message: z.string(),
  file_path: z.string(),
  timestamp: z.string(),
  data: analysisResultsSchema,
});

export type TaskList = z.infer<typeof taskListSchema>;
export type ScrapingMetadataResponse = z.infer<typeof scrapingMetadataResponseSchema>;
export type AnalysisResultsResponse = z.infer<typeof analysisResultsResponseSchema>;

// Database schema for team assignments
export const teamTypeEnum = pgEnum('team_type', [
  'legal_compliance',
  'risk_management', 
  'operations',
  'finance',
  'executive'
]);

export const assignmentStatusEnum = pgEnum('assignment_status', [
  'ai_suggested',
  'assigned',
  'in_progress',
  'completed',
  'reassigned',
  'cancelled'
]);

export const priorityLevelEnum = pgEnum('priority_level', [
  'low',
  'medium',
  'high',
  'critical'
]);

// Teams table
export const teams = pgTable("teams", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name", { length: 100 }).notNull(),
  type: teamTypeEnum("type").notNull(),
  description: text("description"),
  color: varchar("color", { length: 7 }).default('#3B82F6'), // hex color
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Documents table - stores document metadata
export const documents = pgTable("documents", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  filename: varchar("filename", { length: 255 }).notNull(),
  title: varchar("title", { length: 500 }),
  summary: text("summary"),
  department: varchar("department", { length: 100 }),
  contentLength: integer("content_length"),
  workflowId: varchar("workflow_id", { length: 100 }),
  analysisTimestamp: timestamp("analysis_timestamp"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Document assignments table
export const documentAssignments = pgTable("document_assignments", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  documentId: uuid("document_id").references(() => documents.id).notNull(),
  teamId: uuid("team_id").references(() => teams.id).notNull(),
  status: assignmentStatusEnum("status").default('ai_suggested'),
  priority: priorityLevelEnum("priority").default('medium'),
  assignedBy: varchar("assigned_by", { length: 100 }), // user who made assignment
  aiSuggestionReason: text("ai_suggestion_reason"),
  dueDate: timestamp("due_date"),
  completedAt: timestamp("completed_at"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Assignment timeline/history table
export const assignmentTimeline = pgTable("assignment_timeline", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  assignmentId: uuid("assignment_id").references(() => documentAssignments.id).notNull(),
  action: varchar("action", { length: 50 }).notNull(), // 'created', 'assigned', 'reassigned', 'completed', etc.
  fromTeamId: uuid("from_team_id").references(() => teams.id),
  toTeamId: uuid("to_team_id").references(() => teams.id),
  performedBy: varchar("performed_by", { length: 100 }),
  reason: text("reason"),
  metadata: jsonb("metadata"), // additional context
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_assignment_timeline_assignment").on(table.assignmentId),
  index("idx_assignment_timeline_created").on(table.createdAt)
]);

// Actionable items from documents
export const actionableItems = pgTable("actionable_items", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  documentId: uuid("document_id").references(() => documents.id).notNull(),
  title: varchar("title", { length: 500 }).notNull(),
  description: text("description"),
  responsibleParties: text("responsible_parties"),
  implementationTimeline: varchar("implementation_timeline", { length: 200 }),
  complianceRequirements: text("compliance_requirements"),
  documentationNeeded: text("documentation_needed"),
  monitoringMechanism: text("monitoring_mechanism"),
  nonComplianceConsequences: text("non_compliance_consequences"),
  priority: priorityLevelEnum("priority").default('medium'),
  isCompleted: boolean("is_completed").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// Item assignments (which team is assigned to specific actionable items)
export const itemAssignments = pgTable("item_assignments", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  actionableItemId: uuid("actionable_item_id").references(() => actionableItems.id).notNull(),
  teamId: uuid("team_id").references(() => teams.id).notNull(),
  status: assignmentStatusEnum("status").default('assigned'),
  assignedBy: varchar("assigned_by", { length: 100 }),
  dueDate: timestamp("due_date"),
  completedAt: timestamp("completed_at"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Insert schemas
export const insertTeamSchema = createInsertSchema(teams).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertDocumentSchema = createInsertSchema(documents).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertDocumentAssignmentSchema = createInsertSchema(documentAssignments).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertAssignmentTimelineSchema = createInsertSchema(assignmentTimeline).omit({
  id: true,
  createdAt: true,
});

export const insertActionableItemSchema = createInsertSchema(actionableItems).omit({
  id: true,
  createdAt: true,
});

export const insertItemAssignmentSchema = createInsertSchema(itemAssignments).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Type exports
export type Team = typeof teams.$inferSelect;
export type InsertTeam = z.infer<typeof insertTeamSchema>;
export type Document = typeof documents.$inferSelect;
export type InsertDocument = z.infer<typeof insertDocumentSchema>;
export type DocumentAssignment = typeof documentAssignments.$inferSelect;
export type InsertDocumentAssignment = z.infer<typeof insertDocumentAssignmentSchema>;
export type AssignmentTimeline = typeof assignmentTimeline.$inferSelect;
export type InsertAssignmentTimeline = z.infer<typeof insertAssignmentTimelineSchema>;
export type ActionableItem = typeof actionableItems.$inferSelect;
export type InsertActionableItem = z.infer<typeof insertActionableItemSchema>;
export type ItemAssignment = typeof itemAssignments.$inferSelect;
export type InsertItemAssignment = z.infer<typeof insertItemAssignmentSchema>;

// Chat conversations and messages
export const chatConversations = pgTable("chat_conversations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: varchar("title").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const chatMessages = pgTable("chat_messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  conversationId: varchar("conversation_id").notNull().references(() => chatConversations.id, { onDelete: "cascade" }),
  role: varchar("role", { enum: ["user", "assistant"] }).notNull(),
  content: text("content").notNull(),
  timestamp: timestamp("timestamp").defaultNow(),
  apiResponse: jsonb("api_response"), // Store full API response for debugging
});

// Chat insert schemas
export const insertChatConversationSchema = createInsertSchema(chatConversations).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertChatMessageSchema = createInsertSchema(chatMessages).omit({
  id: true,
  timestamp: true,
});

// Chat type exports
export type ChatConversation = typeof chatConversations.$inferSelect;
export type InsertChatConversation = z.infer<typeof insertChatConversationSchema>;
export type ChatMessage = typeof chatMessages.$inferSelect;
export type InsertChatMessage = z.infer<typeof insertChatMessageSchema>;

// Notifications schema
export const recipientTypeEnum = pgEnum('recipient_type', ['team', 'client', 'external']);
export const notificationStatusEnum = pgEnum('notification_status', ['draft', 'scheduled', 'sent', 'failed', 'cancelled']);
export const notificationTypeEnum = pgEnum('notification_type', ['email', 'sms', 'system']);

// Notification templates
export const notificationTemplates = pgTable("notification_templates", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name", { length: 200 }).notNull(),
  type: notificationTypeEnum("type").notNull(),
  subject: varchar("subject", { length: 500 }),
  body: text("body").notNull(),
  isDefault: boolean("is_default").default(false),
  createdBy: varchar("created_by", { length: 100 }),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Notification recipients
export const notificationRecipients = pgTable("notification_recipients", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name", { length: 200 }).notNull(),
  email: varchar("email", { length: 300 }).notNull(),
  phone: varchar("phone", { length: 20 }),
  type: recipientTypeEnum("type").notNull(),
  teamId: uuid("team_id").references(() => teams.id),
  organization: varchar("organization", { length: 200 }),
  designation: varchar("designation", { length: 100 }),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Circular notifications
export const circularNotifications = pgTable("circular_notifications", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  documentId: uuid("document_id").references(() => documents.id),
  circularReference: varchar("circular_reference", { length: 100 }),
  circularTitle: varchar("circular_title", { length: 500 }),
  templateId: uuid("template_id").references(() => notificationTemplates.id),
  customSubject: varchar("custom_subject", { length: 500 }),
  customBody: text("custom_body"),
  notificationType: notificationTypeEnum("notification_type").notNull(),
  status: notificationStatusEnum("status").default('draft'),
  scheduledAt: timestamp("scheduled_at"),
  sentAt: timestamp("sent_at"),
  totalRecipients: integer("total_recipients").default(0),
  successfulDeliveries: integer("successful_deliveries").default(0),
  failedDeliveries: integer("failed_deliveries").default(0),
  createdBy: varchar("created_by", { length: 100 }),
  metadata: jsonb("metadata"), // Store additional context like sender settings
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Notification deliveries (track individual sends)
export const notificationDeliveries = pgTable("notification_deliveries", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  notificationId: uuid("notification_id").references(() => circularNotifications.id).notNull(),
  recipientId: uuid("recipient_id").references(() => notificationRecipients.id).notNull(),
  status: varchar("status", { length: 20 }).notNull(), // 'sent', 'delivered', 'failed', 'bounced'
  deliveredAt: timestamp("delivered_at"),
  failureReason: text("failure_reason"),
  providerResponse: jsonb("provider_response"), // Store SendGrid/SMS provider response
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_delivery_notification").on(table.notificationId),
  index("idx_delivery_recipient").on(table.recipientId),
  index("idx_delivery_status").on(table.status)
]);

// Insert schemas for notifications
export const insertNotificationTemplateSchema = createInsertSchema(notificationTemplates).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertNotificationRecipientSchema = createInsertSchema(notificationRecipients).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertCircularNotificationSchema = createInsertSchema(circularNotifications).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertNotificationDeliverySchema = createInsertSchema(notificationDeliveries).omit({
  id: true,
  createdAt: true,
});

// Type exports for notifications
export type NotificationTemplate = typeof notificationTemplates.$inferSelect;
export type InsertNotificationTemplate = z.infer<typeof insertNotificationTemplateSchema>;
export type NotificationRecipient = typeof notificationRecipients.$inferSelect;
export type InsertNotificationRecipient = z.infer<typeof insertNotificationRecipientSchema>;
export type CircularNotification = typeof circularNotifications.$inferSelect;
export type InsertCircularNotification = z.infer<typeof insertCircularNotificationSchema>;
export type NotificationDelivery = typeof notificationDeliveries.$inferSelect;
export type InsertNotificationDelivery = z.infer<typeof insertNotificationDeliverySchema>;
