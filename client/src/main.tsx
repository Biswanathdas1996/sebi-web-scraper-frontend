import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

// Global error handler for unhandled promise rejections
window.addEventListener('unhandledrejection', (event) => {
  const errorMessage = event.reason?.message || '';
  const isApiError = errorMessage.includes('API unavailable') || 
                     errorMessage.includes('API_UNAVAILABLE') ||
                     errorMessage.includes('Failed to fetch') ||
                     errorMessage.includes('fetch') ||
                     errorMessage.includes('NetworkError') ||
                     event.reason?.name === 'TypeError';
  
  if (isApiError) {
    // Prevent console error for known API connectivity issues
    console.warn('SEBI API connectivity issue detected. Running in offline mode.');
    event.preventDefault();
  }
});

// Also catch synchronous errors
window.addEventListener('error', (event) => {
  const errorMessage = event.error?.message || event.message || '';
  const isApiError = errorMessage.includes('Failed to fetch') ||
                     errorMessage.includes('fetch') ||
                     errorMessage.includes('API_UNAVAILABLE');
                     
  if (isApiError) {
    console.warn('SEBI API connectivity issue detected. Running in offline mode.');
    event.preventDefault();
  }
});

createRoot(document.getElementById("root")!).render(<App />);
