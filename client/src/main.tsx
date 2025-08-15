import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

// Global error handler for unhandled promise rejections
window.addEventListener('unhandledrejection', (event) => {
  if (event.reason?.message?.includes('API unavailable') || 
      event.reason?.message?.includes('Failed to fetch') ||
      event.reason?.message?.includes('fetch')) {
    // Prevent console error for known API connectivity issues
    console.warn('SEBI API is not available. Some features may not work properly.');
    event.preventDefault();
  }
});

createRoot(document.getElementById("root")!).render(<App />);
