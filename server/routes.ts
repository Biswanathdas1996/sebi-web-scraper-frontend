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

  // Chat routes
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
      const { query } = req.body;

      if (!query) {
        return res.status(400).json({ message: "Query is required" });
      }

      // Save user message
      const userMessage = await storage.createChatMessage({
        conversationId,
        role: "user",
        content: query,
        apiResponse: null,
      });

      // Call external chatbot API
      const EXTERNAL_API_BASE = 'http://localhost:8000';
      try {
        const response = await fetch(`${EXTERNAL_API_BASE}/api/chatbot/chat`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ query }),
        });

        if (!response.ok) {
          throw new Error('External API failed');
        }

        const apiData = await response.json();
        const assistantContent = apiData.response || apiData.message || "I couldn't process your request.";

        // Save assistant message with full API response
        const assistantMessage = await storage.createChatMessage({
          conversationId,
          role: "assistant",
          content: assistantContent,
          apiResponse: apiData,
        });

        res.json({
          userMessage,
          assistantMessage,
          apiResponse: apiData,
        });
      } catch (error) {
        console.error("External chatbot API error:", error);
        
        // Fallback response when external API fails
        const fallbackMessage = await storage.createChatMessage({
          conversationId,
          role: "assistant",
          content: "I'm sorry, but I'm currently unable to connect to the SEBI document analysis service. Please try again later or contact support if this issue persists.",
          apiResponse: { error: error instanceof Error ? error.message : String(error), timestamp: new Date().toISOString() },
        });

        res.json({
          userMessage,
          assistantMessage: fallbackMessage,
          apiResponse: { error: "Service temporarily unavailable" },
        });
      }
    } catch (error) {
      console.error("Error processing chat message:", error);
      res.status(500).json({ message: "Failed to process chat message" });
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

  const httpServer = createServer(app);
  return httpServer;
}