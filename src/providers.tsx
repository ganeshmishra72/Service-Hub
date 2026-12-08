'use client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import axios from 'axios'
import React from 'react'

const NON_RETRYABLE_CODES = new Set([
  'ERR_UNAUTHENTICATED',
  'ERR_BACKEND_NOT_CONFIGURED',
  'ERR_AI_NOT_CONFIGURED',
  'ERR_CANCELED',
]);

/**
 * Retries transient network errors, timeouts (408), rate limits (429), and 5xx server faults
 * at most once. Permanent client errors (400, 401, 402, 403, 404, 409, 413, 422) fail fast.
 */
export function shouldRetryQuery(failureCount: number, error: unknown): boolean {
  if (failureCount >= 1) {
    return false;
  }

  if (axios.isAxiosError(error)) {
    if (error.code && NON_RETRYABLE_CODES.has(error.code)) {
      return false;
    }

    const status = error.response?.status;
    if (status === undefined) {
      // Transient network / gateway connection failure
      return true;
    }

    if (status === 408 || status === 429 || status >= 500) {
      return true;
    }

    // Never retry 4xx client errors (400, 401, 403, 404, etc.)
    return false;
  }

  return false;
}

export function calculateRetryDelay(attemptIndex: number): number {
  return Math.min(1000 * 2 ** attemptIndex, 10_000);
}

let browserQueryClient: QueryClient | undefined;

export function createAppQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: shouldRetryQuery,
        retryDelay: calculateRetryDelay,
        // Keep API responses fresh for 2 minutes to prevent duplicate calls across mounts
        staleTime: 2 * 60 * 1000,
        // Retain unused cache entries for 10 minutes in TanStack Query v5
        gcTime: 10 * 60 * 1000,
        // Do not refetch on window focus; preserve explicit live screens
        refetchOnWindowFocus: false,
        refetchOnReconnect: true,
        refetchOnMount: true,
      },
      // Mutations must never auto-retry: booking/payment writes are non-idempotent.
      mutations: {
        retry: false,
      },
    },
  });
}

export function getQueryClient(): QueryClient {
  if (!browserQueryClient) {
    browserQueryClient = createAppQueryClient();
  }
  return browserQueryClient;
}

const Providers = ({ children }: { children: React.ReactNode }) => {
  return (
    <QueryClientProvider client={getQueryClient()}>{children}</QueryClientProvider>
  )
}

export default Providers
