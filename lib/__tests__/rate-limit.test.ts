import { describe, it, expect, beforeEach, vi } from "vitest"

// Ensure Upstash env vars are NOT set so these tests exercise the in-memory
// fallback path deterministically, regardless of the machine running them.
delete process.env.UPSTASH_REDIS_REST_URL
delete process.env.UPSTASH_REDIS_REST_TOKEN

import { rateLimit } from "../rate-limit"

describe("rateLimit (in-memory fallback)", () => {
  beforeEach(() => {
    vi.useRealTimers()
  })

  it("allows requests under the configured limit", async () => {
    const id = `user-${Math.random()}`
    const result = await rateLimit(id, "stream") // limit: 5 per 60s
    expect(result.success).toBe(true)
    expect(result.remaining).toBe(4)
  })

  it("blocks requests once the limit is exceeded", async () => {
    const id = `user-${Math.random()}`
    // "stream" allows 5 requests per window
    for (let i = 0; i < 5; i++) {
      const r = await rateLimit(id, "stream")
      expect(r.success).toBe(true)
    }
    const blocked = await rateLimit(id, "stream")
    expect(blocked.success).toBe(false)
    expect(blocked.remaining).toBe(0)
  })

  it("tracks separate identifiers independently", async () => {
    const a = `user-a-${Math.random()}`
    const b = `user-b-${Math.random()}`

    for (let i = 0; i < 5; i++) await rateLimit(a, "stream")
    const aBlocked = await rateLimit(a, "stream")
    const bAllowed = await rateLimit(b, "stream")

    expect(aBlocked.success).toBe(false)
    expect(bAllowed.success).toBe(true)
  })

  it("tracks separate limit types independently for the same identifier", async () => {
    const id = `user-${Math.random()}`
    for (let i = 0; i < 5; i++) await rateLimit(id, "stream")
    const streamBlocked = await rateLimit(id, "stream")
    const apiAllowed = await rateLimit(id, "api") // separate bucket, much higher limit

    expect(streamBlocked.success).toBe(false)
    expect(apiAllowed.success).toBe(true)
  })

  it("returns a reset timestamp in the future", async () => {
    const id = `user-${Math.random()}`
    const result = await rateLimit(id, "user")
    expect(result.reset).toBeGreaterThan(Date.now())
  })
})
