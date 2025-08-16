import type { Express } from "express";
import { createServer, type Server } from "http";

export async function registerRoutes(app: Express): Promise<Server> {
  // No API routes - frontend calls external SEBI API directly at http://localhost:8000
  // This server only serves the React application
  
  const httpServer = createServer(app);
  return httpServer;
}