import { db } from "./db";
import { teams } from "@shared/schema";
import { eq } from "drizzle-orm";

const defaultTeams = [
  {
    name: "Legal & Compliance",
    type: "legal_compliance" as const,
    description: "Handles regulatory compliance, legal analysis, and audit requirements",
    color: "#DC2626", // red-600
  },
  {
    name: "Risk Management",
    type: "risk_management" as const,
    description: "Evaluates and manages operational and regulatory risks",
    color: "#EA580C", // orange-600
  },
  {
    name: "Operations",
    type: "operations" as const,
    description: "Manages day-to-day operational requirements and implementations",
    color: "#2563EB", // blue-600
  },
  {
    name: "Finance",
    type: "finance" as const,
    description: "Handles financial compliance, deposits, and monetary obligations",
    color: "#059669", // emerald-600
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
    
  } catch (error) {
    console.error("❌ Error initializing database:", error);
    throw error;
  }
}