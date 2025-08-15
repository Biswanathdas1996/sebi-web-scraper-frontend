// Simple in-memory storage for SEBI document processing app
// This app is frontend-focused and doesn't require user management

export interface IStorage {
  // Add any storage methods needed for SEBI workflow management
  // Currently not needed as we're connecting to external API
}

export class MemStorage implements IStorage {
  constructor() {
    // In-memory storage ready for future expansion
  }
}

export const storage = new MemStorage();
