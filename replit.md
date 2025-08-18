# Overview

This is a full-stack web application built with React and Express that serves as a dashboard for managing SEBI (Securities and Exchange Board of India) document processing workflows. The application provides a user interface to trigger document scraping and analysis workflows, monitor task progress, and view results. It's designed to work with an external SEBI document processing API that handles the heavy lifting of document extraction and analysis.

The frontend is a modern React application with TypeScript, featuring a comprehensive UI built with shadcn/ui components. The backend is a minimal Express.js server that currently uses in-memory storage but is configured to support PostgreSQL with Drizzle ORM for future database integration.

# User Preferences

Preferred communication style: Simple, everyday language.

# Recent Changes

## AI Chatbot Implementation - August 18, 2025
- Implemented complete AI chatbot interface with modern glassmorphism design
- Added chat database schema with conversations and messages tables
- Created direct frontend API integration with external SEBI service (localhost:8000)
- Implemented intelligent error handling with fallback responses when API unavailable
- Added conversation management with create, delete, and message history features
- Integrated chatbot into main navigation with dedicated "AI Chat" section
- All conversations and messages are stored in database for persistence
- Removed server-side API processing per user preference for direct frontend calls
- Enhanced markdown renderer with React components for proper URL formatting
- Optimized API calls with caching and reduced refetch frequency to improve performance

## UI Refactoring - August 18, 2025
- Completely refactored TeamAssignmentPanel component with modern design system
- Improved text contrast and readability across all team assignment interfaces  
- Implemented consistent light/dark mode support with proper color schemes
- Added gradient backgrounds and glassmorphism effects for professional appearance
- Enhanced component styling with better spacing, typography, and visual hierarchy
- Updated all dialogs and modals with modern styling
- Fixed syntax errors and improved component structure
- Team assignment system now fully functional with polished UI design

# System Architecture

## Frontend Architecture

The client-side application is built with **React 18** and **TypeScript**, using **Vite** as the build tool and development server. The architecture follows modern React patterns with functional components and hooks.

**UI Framework**: The application uses **shadcn/ui** component library built on top of **Radix UI** primitives and styled with **Tailwind CSS**. This provides a comprehensive set of accessible, customizable components with consistent design patterns.

**State Management**: Uses **TanStack Query** (React Query) for server state management, providing caching, synchronization, and background updates. Local state is managed with React's built-in hooks (useState, useContext).

**Routing**: Implements **Wouter** as a lightweight client-side router, currently supporting a simple home page and 404 fallback.

**Component Structure**: The application is organized into feature-based components:
- Dashboard components for workflow management
- Task monitoring and progress tracking
- Document viewing and analysis results
- API health monitoring

## Backend Architecture

The server uses **Express.js** with TypeScript in a minimal REST API configuration. The current implementation includes:

**Storage Layer**: Currently uses an in-memory storage implementation (`MemStorage`) with a clean interface (`IStorage`) that can be easily swapped for database persistence. The storage interface is designed for user management operations.

**API Integration**: The frontend connects to an external SEBI document processing API (running on port 8000) for core functionality like workflow triggering, task monitoring, and result retrieval.

**Development Setup**: Includes Vite integration for seamless development experience with HMR (Hot Module Replacement) and proper asset handling.

## Data Storage Solutions

**Current State**: Uses in-memory storage for development and testing purposes.

**Database Ready**: Configured with **Drizzle ORM** for PostgreSQL integration. The setup includes:
- Database schema definitions in TypeScript
- Migration support with Drizzle Kit
- Connection configuration for Neon Database (serverless PostgreSQL)
- Environment-based database URL configuration

**Schema Design**: Basic user management schema is defined, suggesting future authentication features.

## Authentication and Authorization

Currently, the application does not implement authentication or authorization mechanisms. The API requests are made without authentication credentials, suggesting this is designed for internal or development use.

The user schema in the shared types suggests that authentication features may be planned for future implementation.

## External Dependencies

**Primary Integration**: The application is designed to work with a SEBI Document Processing API that provides:
- Workflow triggering and management
- Document scraping from SEBI sources
- Document analysis and classification
- Task status monitoring and progress tracking
- File downloads for metadata and analysis results

**Database**: Configured for **Neon Database** (serverless PostgreSQL) through environment variables.

**UI Libraries**: Heavy reliance on Radix UI primitives for accessibility and Tailwind CSS for styling, providing a modern and accessible user interface.

**Development Tools**: Includes Replit-specific integrations for development environment support and error handling.

The architecture is well-suited for a document processing dashboard that needs to provide real-time updates, file management, and workflow monitoring capabilities while maintaining a clean separation between the UI layer and the external document processing services.