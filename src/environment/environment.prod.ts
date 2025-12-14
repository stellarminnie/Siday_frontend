export const environment = {
  production: true,
  // In Docker, browser makes requests to localhost, which Docker Desktop maps correctly
  // The backend service is exposed on port 8000, so browser can access it via localhost:8000
  apiBase: (typeof window !== 'undefined' && (window as any).__API_BASE_URL__) 
    ? (window as any).__API_BASE_URL__ 
    : 'http://localhost:8000/api'
};

