'use client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import React from 'react'

let browserQueryClient: QueryClient | undefined;

export function getQueryClient(): QueryClient {
  if (!browserQueryClient) {
    browserQueryClient = new QueryClient({
      defaultOptions: {
        queries: {
          // One retry keeps the UI resilient without hammering failing services.
          retry: 1,
          // Cache queries for 2 minutes to prevent repeated background refetching on every page reload
          staleTime: 120_000,
          // Do not refetch on window focus by default; screens opt in where live data matters.
          refetchOnWindowFocus: false,
        },
        // Mutations must never auto-retry: booking/payment writes are non-idempotent.
        mutations: {
          retry: false,
        },
      },
    });
  }
  return browserQueryClient;
}

const Providers = ({ children }: { children: React.ReactNode }) => {
  return (
    <QueryClientProvider client={getQueryClient()}>{children}</QueryClientProvider>
  )
}

export default Providers
