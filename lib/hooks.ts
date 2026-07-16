"use client"

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"

// ─── Usage Data ──────────────────────────────────────────────────────────────

export interface UsageData {
  plan: "FREE" | "PRO" | "ENTERPRISE"
  charsUsed: number
  charsLimit: number
  stripeSubscriptionId: string | null
  stripeCurrentPeriodEnd: string | null
  apiRequests: number
  voicesCloned: number
  recentGenerations: Array<{
    id: string
    text: string
    voiceId: string
    modelId: string
    charCount: number
    durationSeconds: number
    status: string
    createdAt: string
  }>
  chartGenerations: Array<{
    createdAt: string
    charCount: number
  }>
}

async function fetchUsage(): Promise<UsageData> {
  const res = await fetch("/api/usage")
  if (!res.ok) throw new Error("Failed to fetch usage")
  return res.json()
}

/**
 * Cached usage data — shared across sidebar, usage page, settings, voice studio.
 * staleTime: 2 min → navigating between pages uses cached data instantly.
 * Components that need fresh data can call refetch().
 */
export function useUsage() {
  return useQuery({
    queryKey: ["usage"],
    queryFn: fetchUsage,
    staleTime: 30 * 1000, // 30s — also invalidated immediately after generation
  })
}

// ─── Health Check ────────────────────────────────────────────────────────────

interface HealthData {
  status: string
  modelServer: "online" | "offline"
}

async function fetchHealth(): Promise<HealthData> {
  const res = await fetch("/api/health")
  if (!res.ok) throw new Error("Health check failed")
  return res.json()
}

/**
 * Cached health status — stale for 30 seconds, doesn't block navigation.
 * placeholderData prevents the "Checking..." flash on every page.
 */
export function useHealth() {
  return useQuery({
    queryKey: ["health"],
    queryFn: fetchHealth,
    staleTime: 30 * 1000,
    gcTime: 5 * 60 * 1000,
    retry: false,
    placeholderData: { status: "ok", modelServer: "online" as const },
  })
}

// ─── API Keys ─────────────────────────────────────────────────────────────────

export interface ApiKey {
  id: string
  name: string
  key: string
  createdAt: string
  lastUsedAt: string | null
  requestCount: number
  isActive: boolean
}

async function fetchApiKeys(): Promise<ApiKey[]> {
  const res = await fetch("/api/api-keys")
  if (!res.ok) throw new Error("Failed to fetch API keys")
  const data = await res.json()
  return data.keys || []
}

export function useApiKeys() {
  return useQuery({
    queryKey: ["api-keys"],
    queryFn: fetchApiKeys,
    staleTime: 2 * 60 * 1000,
  })
}

export function useCreateApiKey() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (name: string) => {
      const res = await fetch("/api/api-keys", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      return data as { key: string; apiKey: ApiKey }
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["api-keys"] }),
  })
}

export function useDeleteApiKey() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      await fetch(`/api/api-keys/${id}`, { method: "DELETE" })
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["api-keys"] }),
  })
}

// ─── Voice Profiles ───────────────────────────────────────────────────────────

export interface VoiceProfile {
  id: string
  name: string
  createdAt: string
}

async function fetchVoiceProfiles(): Promise<VoiceProfile[]> {
  const res = await fetch("/api/voice-profiles")
  if (!res.ok) throw new Error("Failed to fetch voice profiles")
  const data = await res.json()
  return data.profiles || []
}

export function useVoiceProfiles() {
  return useQuery({
    queryKey: ["voice-profiles"],
    queryFn: fetchVoiceProfiles,
    staleTime: 2 * 60 * 1000,
  })
}
