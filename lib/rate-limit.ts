import { NextResponse } from "next/server"
import { Ratelimit } from "@upstash/ratelimit"
import { Redis } from "@upstash/redis"

/**
 * Distributed rate limiter backed by Upstash Redis when configured
 * (UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN), with an in-memory
 * sliding-window fallback for local development without Redis.
 *
 * The in-memory fallback is per-instance and resets on redeploy, so it must
 * NEVER be relied on in production — a production deployment without Redis
 * configured logs a loud warning on first use instead of silently limiting
 * per-instance only (which is not a real limit at all behind a load balancer).
 */

interface RateLimitConfig {
  /** Max requests in the window */
  maxRequests: number
  /** Window duration in seconds (Upstash) */
  windowSeconds: number
}

const LIMITS: Record<string, RateLimitConfig> = {
  // API key-based requests (public API)
  api: { maxRequests: 60, windowSeconds: 60 },
  // Authenticated user requests (dashboard)
  user: { maxRequests: 30, windowSeconds: 60 },
  // Generation (heavier, rate limit more strictly)
  generate: { maxRequests: 10, windowSeconds: 60 },
  // Streaming
  stream: { maxRequests: 5, windowSeconds: 60 },
}

type LimitType = keyof typeof LIMITS

const hasUpstash = !!process.env.UPSTASH_REDIS_REST_URL && !!process.env.UPSTASH_REDIS_REST_TOKEN

let warnedAboutMemoryFallback = false

// ─── Upstash-backed limiter (production) ──────────────────────────────────────

let redis: Redis | null = null
const upstashLimiters = new Map<LimitType, Ratelimit>()

function getUpstashLimiter(type: LimitType): Ratelimit {
  if (!redis) redis = Redis.fromEnv()
  let limiter = upstashLimiters.get(type)
  if (!limiter) {
    const config = LIMITS[type]
    limiter = new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(config.maxRequests, `${config.windowSeconds} s`),
      prefix: `resonix:ratelimit:${type}`,
    })
    upstashLimiters.set(type, limiter)
  }
  return limiter
}

// ─── In-memory limiter (local development fallback only) ─────────────────────

interface RateLimitEntry {
  tokens: number
  lastRefill: number
}

const memoryStore = new Map<string, RateLimitEntry>()

if (typeof setInterval !== "undefined") {
  setInterval(() => {
    const now = Date.now()
    for (const [key, entry] of memoryStore) {
      if (now - entry.lastRefill > 120_000) memoryStore.delete(key)
    }
  }, 300_000)
}

function memoryRateLimit(
  identifier: string,
  type: LimitType,
): { success: boolean; remaining: number; reset: number } {
  const config = LIMITS[type]
  const windowMs = config.windowSeconds * 1000
  const key = `${type}:${identifier}`
  const now = Date.now()

  let entry = memoryStore.get(key)
  if (!entry) {
    entry = { tokens: config.maxRequests - 1, lastRefill: now }
    memoryStore.set(key, entry)
    return { success: true, remaining: entry.tokens, reset: now + windowMs }
  }

  const elapsed = now - entry.lastRefill
  const refill = Math.floor(elapsed / windowMs) * config.maxRequests
  if (refill > 0) {
    entry.tokens = Math.min(config.maxRequests, entry.tokens + refill)
    entry.lastRefill = now
  }

  if (entry.tokens <= 0) {
    return { success: false, remaining: 0, reset: entry.lastRefill + windowMs }
  }

  entry.tokens -= 1
  return { success: true, remaining: entry.tokens, reset: entry.lastRefill + windowMs }
}

// ─── Public API ────────────────────────────────────────────────────────────────

export interface RateLimitResult {
  success: boolean
  remaining: number
  reset: number
}

export async function rateLimit(
  identifier: string,
  type: LimitType = "user",
): Promise<RateLimitResult> {
  if (hasUpstash) {
    const limiter = getUpstashLimiter(type)
    const { success, remaining, reset } = await limiter.limit(identifier)
    return { success, remaining, reset }
  }

  if (process.env.NODE_ENV === "production" && !warnedAboutMemoryFallback) {
    warnedAboutMemoryFallback = true
    console.error(
      "\n⚠️ Rate limiting is running on the in-memory fallback in production. " +
      "This limit is per-instance only and will NOT be enforced correctly behind " +
      "multiple server instances or serverless invocations. Set UPSTASH_REDIS_REST_URL " +
      "and UPSTASH_REDIS_REST_TOKEN to enable distributed rate limiting.\n"
    )
  }

  return memoryRateLimit(identifier, type)
}

export function rateLimitResponse(result: RateLimitResult) {
  return NextResponse.json(
    { error: "Too many requests. Please slow down." },
    {
      status: 429,
      headers: {
        "X-RateLimit-Remaining": String(result.remaining),
        "X-RateLimit-Reset": String(Math.ceil(result.reset / 1000)),
        "Retry-After": String(Math.ceil((result.reset - Date.now()) / 1000)),
      },
    },
  )
}
