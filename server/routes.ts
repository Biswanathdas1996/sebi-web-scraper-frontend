import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertTeamSchema, 
  insertDocumentSchema, 
  insertDocumentAssignmentSchema,
  insertActionableItemSchema 
} from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Team management routes
  app.get("/api/teams", async (req, res) => {
    try {
      const teams = await storage.getTeams();
      res.json(teams);
    } catch (error) {
      console.error("Error fetching teams:", error);
      res.status(500).json({ message: "Failed to fetch teams" });
    }
  });

  app.post("/api/teams", async (req, res) => {
    try {
      const teamData = insertTeamSchema.parse(req.body);
      const team = await storage.createTeam(teamData);
      res.json(team);
    } catch (error) {
      console.error("Error creating team:", error);
      res.status(500).json({ message: "Failed to create team" });
    }
  });

  // Document management routes
  app.post("/api/documents", async (req, res) => {
    try {
      const documentData = insertDocumentSchema.parse(req.body);
      const document = await storage.createDocument(documentData);
      res.json(document);
    } catch (error) {
      console.error("Error creating document:", error);
      res.status(500).json({ message: "Failed to create document" });
    }
  });

  app.get("/api/documents/:id", async (req, res) => {
    try {
      const document = await storage.getDocument(req.params.id);
      if (!document) {
        return res.status(404).json({ message: "Document not found" });
      }
      res.json(document);
    } catch (error) {
      console.error("Error fetching document:", error);
      res.status(500).json({ message: "Failed to fetch document" });
    }
  });

  // Assignment management routes
  app.get("/api/documents/:id/assignments", async (req, res) => {
    try {
      const assignments = await storage.getDocumentAssignments(req.params.id);
      res.json(assignments);
    } catch (error) {
      console.error("Error fetching assignments:", error);
      res.status(500).json({ message: "Failed to fetch assignments" });
    }
  });

  app.post("/api/assignments", async (req, res) => {
    try {
      const assignmentData = insertDocumentAssignmentSchema.parse(req.body);
      const assignment = await storage.createDocumentAssignment(assignmentData);
      res.json(assignment);
    } catch (error) {
      console.error("Error creating assignment:", error);
      res.status(500).json({ message: "Failed to create assignment" });
    }
  });

  app.patch("/api/assignments/:id/status", async (req, res) => {
    try {
      const { status, completedBy } = req.body;
      const assignment = await storage.updateAssignmentStatus(req.params.id, status, completedBy);
      res.json(assignment);
    } catch (error) {
      console.error("Error updating assignment status:", error);
      res.status(500).json({ message: "Failed to update assignment status" });
    }
  });

  app.patch("/api/assignments/:id/reassign", async (req, res) => {
    try {
      const { newTeamId, reason, performedBy } = req.body;
      const assignment = await storage.reassignToTeam(req.params.id, newTeamId, reason, performedBy);
      res.json(assignment);
    } catch (error) {
      console.error("Error reassigning:", error);
      res.status(500).json({ message: "Failed to reassign assignment" });
    }
  });

  // Timeline routes
  app.get("/api/assignments/:id/timeline", async (req, res) => {
    try {
      const timeline = await storage.getAssignmentTimeline(req.params.id);
      res.json(timeline);
    } catch (error) {
      console.error("Error fetching timeline:", error);
      res.status(500).json({ message: "Failed to fetch timeline" });
    }
  });

  // AI suggestions route
  app.post("/api/documents/ai-suggestions", async (req, res) => {
    try {
      const documentData = req.body;
      const suggestions = await storage.generateTeamSuggestions(documentData);
      res.json(suggestions);
    } catch (error) {
      console.error("Error generating AI suggestions:", error);
      res.status(500).json({ message: "Failed to generate AI suggestions" });
    }
  });

  // Actionable items routes
  app.post("/api/documents/:id/actionable-items", async (req, res) => {
    try {
      const items = req.body.map((item: any) => ({
        ...item,
        documentId: req.params.id
      }));
      const validatedItems = items.map((item: any) => insertActionableItemSchema.parse(item));
      const createdItems = await storage.createActionableItems(validatedItems);
      res.json(createdItems);
    } catch (error) {
      console.error("Error creating actionable items:", error);
      res.status(500).json({ message: "Failed to create actionable items" });
    }
  });

  app.get("/api/documents/:id/actionable-items", async (req, res) => {
    try {
      const items = await storage.getActionableItems(req.params.id);
      res.json(items);
    } catch (error) {
      console.error("Error fetching actionable items:", error);
      res.status(500).json({ message: "Failed to fetch actionable items" });
    }
  });

  app.post("/api/actionable-items/:id/assign", async (req, res) => {
    try {
      const { teamId, assignedBy } = req.body;
      const assignment = await storage.assignItemToTeam(req.params.id, teamId, assignedBy);
      res.json(assignment);
    } catch (error) {
      console.error("Error assigning item to team:", error);
      res.status(500).json({ message: "Failed to assign item to team" });
    }
  });

  // Database viewer routes
  app.get("/api/database/stats", async (req, res) => {
    try {
      const stats = await storage.getDatabaseStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching database stats:", error);
      res.status(500).json({ message: "Failed to fetch database stats" });
    }
  });

  app.get("/api/database/teams", async (req, res) => {
    try {
      const teams = await storage.getAllTeams();
      res.json(teams);
    } catch (error) {
      console.error("Error fetching all teams:", error);
      res.status(500).json({ message: "Failed to fetch teams" });
    }
  });

  app.get("/api/database/documents", async (req, res) => {
    try {
      const documents = await storage.getAllDocuments();
      res.json(documents);
    } catch (error) {
      console.error("Error fetching all documents:", error);
      res.status(500).json({ message: "Failed to fetch documents" });
    }
  });

  app.get("/api/database/assignments", async (req, res) => {
    try {
      const assignments = await storage.getAllAssignments();
      res.json(assignments);
    } catch (error) {
      console.error("Error fetching all assignments:", error);
      res.status(500).json({ message: "Failed to fetch assignments" });
    }
  });

  app.get("/api/database/timeline", async (req, res) => {
    try {
      const timeline = await storage.getAllTimeline();
      res.json(timeline);
    } catch (error) {
      console.error("Error fetching all timeline:", error);
      res.status(500).json({ message: "Failed to fetch timeline" });
    }
  });

  app.get("/api/database/actionable-items", async (req, res) => {
    try {
      const items = await storage.getAllActionableItems();
      res.json(items);
    } catch (error) {
      console.error("Error fetching all actionable items:", error);
      res.status(500).json({ message: "Failed to fetch actionable items" });
    }
  });

  app.get("/api/database/item-assignments", async (req, res) => {
    try {
      const assignments = await storage.getAllItemAssignments();
      res.json(assignments);
    } catch (error) {
      console.error("Error fetching all item assignments:", error);
      res.status(500).json({ message: "Failed to fetch item assignments" });
    }
  });

  // SEBI-specific table endpoints
  app.get("/api/database/sebi-documents", async (req, res) => {
    try {
      const sebiDocs = await storage.getAllSebiDocuments();
      res.json(sebiDocs);
    } catch (error) {
      console.error("Error fetching SEBI documents:", error);
      res.status(500).json({ message: "Failed to fetch SEBI documents" });
    }
  });

  app.get("/api/database/sebi-actionable-items", async (req, res) => {
    try {
      const sebiItems = await storage.getAllSebiActionableItems();
      res.json(sebiItems);
    } catch (error) {
      console.error("Error fetching SEBI actionable items:", error);
      res.status(500).json({ message: "Failed to fetch SEBI actionable items" });
    }
  });

  app.get("/api/database/sebi-analysis-metadata", async (req, res) => {
    try {
      const metadata = await storage.getAllSebiAnalysisMetadata();
      res.json(metadata);
    } catch (error) {
      console.error("Error fetching SEBI analysis metadata:", error);
      res.status(500).json({ message: "Failed to fetch SEBI analysis metadata" });
    }
  });

  app.get("/api/database/sebi-key-clauses", async (req, res) => {
    try {
      const clauses = await storage.getAllSebiKeyClauses();
      res.json(clauses);
    } catch (error) {
      console.error("Error fetching SEBI key clauses:", error);
      res.status(500).json({ message: "Failed to fetch SEBI key clauses" });
    }
  });

  app.get("/api/database/sebi-key-metrics", async (req, res) => {
    try {
      const metrics = await storage.getAllSebiKeyMetrics();
      res.json(metrics);
    } catch (error) {
      console.error("Error fetching SEBI key metrics:", error);
      res.status(500).json({ message: "Failed to fetch SEBI key metrics" });
    }
  });

  // Chat routes - simplified for local storage only
  app.get("/api/chat/conversations", async (req, res) => {
    try {
      const conversations = await storage.getChatConversations();
      res.json(conversations);
    } catch (error) {
      console.error("Error fetching conversations:", error);
      res.status(500).json({ message: "Failed to fetch conversations" });
    }
  });

  app.post("/api/chat/conversations", async (req, res) => {
    try {
      const { title } = req.body;
      if (!title) {
        return res.status(400).json({ message: "Title is required" });
      }

      const conversation = await storage.createChatConversation({ title });
      res.json(conversation);
    } catch (error) {
      console.error("Error creating conversation:", error);
      res.status(500).json({ message: "Failed to create conversation" });
    }
  });

  app.get("/api/chat/conversations/:id/messages", async (req, res) => {
    try {
      const { id } = req.params;
      const messages = await storage.getChatMessages(id);
      res.json(messages);
    } catch (error) {
      console.error("Error fetching messages:", error);
      res.status(500).json({ message: "Failed to fetch messages" });
    }
  });

  app.post("/api/chat/conversations/:id/messages", async (req, res) => {
    try {
      const { id: conversationId } = req.params;
      const { role, content, apiResponse } = req.body;

      if (!role || !content) {
        return res.status(400).json({ message: "Role and content are required" });
      }

      // Save message to database
      const message = await storage.createChatMessage({
        conversationId,
        role,
        content,
        apiResponse,
      });

      res.json(message);
    } catch (error) {
      console.error("Error saving message:", error);
      res.status(500).json({ message: "Failed to save message" });
    }
  });

  app.patch("/api/chat/conversations/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const { title } = req.body;
      const updatedConversation = await storage.updateChatConversation(id, { title });
      res.json(updatedConversation);
    } catch (error) {
      console.error("Error updating conversation:", error);
      res.status(500).json({ message: "Failed to update conversation" });
    }
  });

  app.delete("/api/chat/conversations/:id", async (req, res) => {
    try {
      const { id } = req.params;
      await storage.deleteChatConversation(id);
      res.json({ message: "Conversation deleted successfully" });
    } catch (error) {
      console.error("Error deleting conversation:", error);
      res.status(500).json({ message: "Failed to delete conversation" });
    }
  });

  // Notification Templates Routes
  app.get("/api/notifications/templates", async (req, res) => {
    try {
      const templates = await storage.getNotificationTemplates();
      res.json(templates);
    } catch (error) {
      console.error("Error fetching templates:", error);
      res.status(500).json({ message: "Failed to fetch templates" });
    }
  });

  app.post("/api/notifications/templates", async (req, res) => {
    try {
      const template = await storage.createNotificationTemplate(req.body);
      res.json(template);
    } catch (error) {
      console.error("Error creating template:", error);
      res.status(500).json({ message: "Failed to create template" });
    }
  });

  app.put("/api/notifications/templates/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const template = await storage.updateNotificationTemplate(id, req.body);
      res.json(template);
    } catch (error) {
      console.error("Error updating template:", error);
      res.status(500).json({ message: "Failed to update template" });
    }
  });

  app.delete("/api/notifications/templates/:id", async (req, res) => {
    try {
      const { id } = req.params;
      await storage.deleteNotificationTemplate(id);
      res.json({ message: "Template deleted successfully" });
    } catch (error) {
      console.error("Error deleting template:", error);
      res.status(500).json({ message: "Failed to delete template" });
    }
  });

  // Notification Recipients Routes
  app.get("/api/notifications/recipients", async (req, res) => {
    try {
      const recipients = await storage.getNotificationRecipients();
      res.json(recipients);
    } catch (error) {
      console.error("Error fetching recipients:", error);
      res.status(500).json({ message: "Failed to fetch recipients" });
    }
  });

  app.post("/api/notifications/recipients", async (req, res) => {
    try {
      const recipient = await storage.createNotificationRecipient(req.body);
      res.json(recipient);
    } catch (error) {
      console.error("Error creating recipient:", error);
      res.status(500).json({ message: "Failed to create recipient" });
    }
  });

  app.put("/api/notifications/recipients/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const recipient = await storage.updateNotificationRecipient(id, req.body);
      res.json(recipient);
    } catch (error) {
      console.error("Error updating recipient:", error);
      res.status(500).json({ message: "Failed to update recipient" });
    }
  });

  app.delete("/api/notifications/recipients/:id", async (req, res) => {
    try {
      const { id } = req.params;
      await storage.deleteNotificationRecipient(id);
      res.json({ message: "Recipient deleted successfully" });
    } catch (error) {
      console.error("Error deleting recipient:", error);
      res.status(500).json({ message: "Failed to delete recipient" });
    }
  });

  // Circular Notifications Routes
  app.get("/api/notifications", async (req, res) => {
    try {
      const notifications = await storage.getCircularNotifications();
      res.json(notifications);
    } catch (error) {
      console.error("Error fetching notifications:", error);
      res.status(500).json({ message: "Failed to fetch notifications" });
    }
  });

  app.post("/api/notifications", async (req, res) => {
    try {
      const { recipients: recipientIds, ...notificationData } = req.body;
      
      // Create the notification
      const notification = await storage.createCircularNotification({
        ...notificationData,
        totalRecipients: recipientIds.length,
        createdBy: 'system', // In a real app, this would be the authenticated user
      });

      // Get recipients details
      const recipients = await storage.getNotificationRecipients();
      const selectedRecipients = recipients.filter((r: any) => recipientIds.includes(r.id));

      // Create delivery records
      const deliveries = [];
      for (const recipient of selectedRecipients) {
        const delivery = await storage.createNotificationDelivery({
          notificationId: notification.id,
          recipientId: recipient.id,
          status: 'sent',
        });
        deliveries.push(delivery);
      }

      // Send notifications (placeholder - in real implementation, use SendGrid or SMS service)
      let successfulDeliveries = 0;
      let failedDeliveries = 0;

      try {
        // Simulate sending emails/SMS
        await simulateNotificationSending(notification, selectedRecipients);
        successfulDeliveries = selectedRecipients.length;
        
        // Update notification status
        await storage.updateCircularNotificationStatus(notification.id, 'sent', {
          successfulDeliveries,
          failedDeliveries,
          sentAt: new Date(),
        });
        
      } catch (error) {
        failedDeliveries = selectedRecipients.length;
        await storage.updateCircularNotificationStatus(notification.id, 'failed', {
          successfulDeliveries,
          failedDeliveries,
          error: error.message,
        });
      }

      res.json({
        notification,
        deliveries,
        summary: {
          total: recipientIds.length,
          successful: successfulDeliveries,
          failed: failedDeliveries,
        },
      });
    } catch (error) {
      console.error("Error creating notification:", error);
      res.status(500).json({ message: "Failed to create notification" });
    }
  });

  app.get("/api/notifications/:id/deliveries", async (req, res) => {
    try {
      const { id } = req.params;
      const deliveries = await storage.getNotificationDeliveries(id);
      res.json(deliveries);
    } catch (error) {
      console.error("Error fetching deliveries:", error);
      res.status(500).json({ message: "Failed to fetch deliveries" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

// Placeholder function for notification sending
async function simulateNotificationSending(notification: any, recipients: any[]): Promise<void> {
  // In real implementation, this would integrate with SendGrid for emails and SMS services
  console.log(`Sending notification "${notification.circularTitle}" to ${recipients.length} recipients`);
  
  // Simulate some processing time
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  // Log notification details
  console.log(`Circular: ${notification.circularReference}`);
  console.log(`Recipients: ${recipients.map(r => r.email).join(', ')}`);
  console.log('Notification sent successfully (simulated)');
}