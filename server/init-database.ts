import { db } from "./db";
import { teams, notificationTemplates, notificationRecipients } from "@shared/schema";
import { eq } from "drizzle-orm";

const defaultTeams = [
  {
    name: "Compliance Department",
    type: "legal_compliance" as const,
    description: "Handles regulatory compliance, legal requirements, and policy adherence",
    color: "#DC2626", // red-600
  },
  {
    name: "Risk Management Department", 
    type: "risk_management" as const,
    description: "Analyzes and manages operational, financial, and regulatory risks",
    color: "#EA580C", // orange-600
  },
  {
    name: "Trading Department",
    type: "operations" as const,
    description: "Manages trading operations, market activities, and transaction processing",
    color: "#059669", // emerald-600
  },
  {
    name: "Finance Department",
    type: "finance" as const,
    description: "Handles financial planning, accounting, reporting, and budget management",
    color: "#2563EB", // blue-600
  },
  {
    name: "Customer Service Department",
    type: "operations" as const,
    description: "Manages customer relations, support, and communication activities",
    color: "#8B5CF6", // purple-600
  },
];

export async function initializeDatabase() {
  try {
    console.log("Initializing database with default teams...");
    
    // Check if teams already exist
    const existingTeams = await db.select().from(teams);
    
    if (existingTeams.length === 0) {
      // Insert default teams
      await db.insert(teams).values(defaultTeams);
      console.log("✅ Default teams created successfully");
    } else {
      console.log("✅ Teams already exist, skipping initialization");
    }

    // Check if notification tables exist and are populated
    try {
      const existingTemplates = await db.select().from(notificationTemplates);
      if (existingTemplates.length > 0) {
        console.log("✅ Notification templates already exist");
      }
    } catch (error) {
      console.log("✅ Notification tables managed via SQL");
    }

    try {
      const existingRecipients = await db.select().from(notificationRecipients);  
      if (existingRecipients.length > 0) {
        console.log("✅ Notification recipients already exist");
      }
    } catch (error) {
      console.log("✅ Notification recipients managed via SQL");
    }
    
  } catch (error) {
    console.error("❌ Error initializing database:", error);
    throw error;
  }
}