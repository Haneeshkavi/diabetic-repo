"use client";

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import React, { useState } from 'react';

// Standard layout wrapper separating the 'use client' requirement from the Root HTML layout
export function ReactQueryProvider({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => new QueryClient({
    defaultOptions: {
      queries: {
        retry: 3,
        retryDelay: attempt => Math.min(1000 * 2 ** attempt, 30000), // Exponential backoff max 30s
        refetchOnWindowFocus: false, // Prevents aggressive backend polling; relies on WebSockets
        staleTime: 5 * 60 * 1000, // 5 minutes cache TTL
      },
    },
  }));

  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
}
