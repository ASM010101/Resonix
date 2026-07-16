"use client"

import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { useState } from "react"

export function QueryProvider({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            // Data stays fresh for 2 minutes — no refetch during navigation
            staleTime: 2 * 60 * 1000,
            // Cache lives for 5 minutes even after unmount
            gcTime: 5 * 60 * 1000,
            // Don't refetch when window regains focus (annoying in dev)
            refetchOnWindowFocus: false,
            // Retry once on failure
            retry: 1,
          },
        },
      })
  )

  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
}
