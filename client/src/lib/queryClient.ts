import { QueryClient, QueryFunction } from "@tanstack/react-query";

async function throwIfResNotOk(res: Response) {
  if (!res.ok) {
    const text = (await res.text()) || res.statusText;
    throw new Error(`${res.status}: ${text}`);
  }
}

export async function apiRequest(
  method: string,
  url: string,
  data?: unknown | undefined,
): Promise<Response> {
  try {
    const headers: HeadersInit = {
      "Accept": "application/json",
    };
    if (data) {
      headers["Content-Type"] = "application/json";
    }
    
    const res = await fetch(url, {
      method,
      headers,
      body: data ? JSON.stringify(data) : undefined,
      mode: "cors",
      credentials: "omit",
    });

    await throwIfResNotOk(res);
    return res;
  } catch (error: any) {
    // Handle all fetch-related errors gracefully
    const isNetworkError = error instanceof TypeError || 
                           error.name === 'TypeError' ||
                           error.message?.includes('fetch') ||
                           error.message?.includes('Failed to fetch') ||
                           error.message?.includes('NetworkError');
    
    if (isNetworkError) {
      // Don't throw - return a mock response to prevent runtime errors
      console.warn('SEBI API unavailable:', error.message);
      throw new Error('API_UNAVAILABLE');
    }
    throw error;
  }
}

type UnauthorizedBehavior = "returnNull" | "throw";
export const getQueryFn: <T>(options: {
  on401: UnauthorizedBehavior;
}) => QueryFunction<T> =
  ({ on401: unauthorizedBehavior }) =>
  async ({ queryKey }) => {
    try {
      const res = await fetch(queryKey.join("/") as string, {
        credentials: "omit",
        mode: "cors",
        headers: {
          "Accept": "application/json",
        },
      });

      if (unauthorizedBehavior === "returnNull" && res.status === 401) {
        return null;
      }

      await throwIfResNotOk(res);
      return await res.json();
    } catch (error: any) {
      // Handle all fetch-related errors gracefully
      const isNetworkError = error instanceof TypeError || 
                             error.name === 'TypeError' ||
                             error.message?.includes('fetch') ||
                             error.message?.includes('Failed to fetch') ||
                             error.message?.includes('NetworkError');
      
      if (isNetworkError) {
        console.warn('SEBI API unavailable for query:', queryKey);
        throw new Error('API_UNAVAILABLE');
      }
      throw error;
    }
  };

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      queryFn: getQueryFn({ on401: "throw" }),
      refetchInterval: false,
      refetchOnWindowFocus: false,
      staleTime: Infinity,
      retry: false,
      // Prevent unhandled promise rejections in console
      throwOnError: false,
    },
    mutations: {
      retry: false,
      // Prevent unhandled promise rejections in console  
      throwOnError: false,
    },
  },
});
