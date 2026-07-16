import { describe, it, expect } from "vitest"
import {
  generateApiKey,
  hashApiKey,
  apiKeyPrefix,
  formatNumber,
  formatBytes,
  formatDuration,
  truncate,
  suggestEmailCorrection,
} from "../utils"

describe("generateApiKey", () => {
  it("produces keys with the vx_ prefix", () => {
    const key = generateApiKey()
    expect(key.startsWith("vx_")).toBe(true)
  })

  it("produces sufficiently long, high-entropy random keys", () => {
    const key = generateApiKey()
    // "vx_" + 48 hex chars (24 random bytes)
    expect(key.length).toBe(3 + 48)
  })

  it("never produces the same key twice across many calls", () => {
    const keys = new Set(Array.from({ length: 200 }, () => generateApiKey()))
    expect(keys.size).toBe(200)
  })
})

describe("hashApiKey", () => {
  it("is deterministic — the same input always hashes the same way", async () => {
    const key = "vx_abc123"
    const h1 = await hashApiKey(key)
    const h2 = await hashApiKey(key)
    expect(h1).toBe(h2)
  })

  it("produces different hashes for different inputs", async () => {
    const h1 = await hashApiKey("vx_abc123")
    const h2 = await hashApiKey("vx_abc124")
    expect(h1).not.toBe(h2)
  })

  it("never returns the raw key as its own hash (no accidental passthrough)", async () => {
    const key = "vx_abc123"
    const hash = await hashApiKey(key)
    expect(hash).not.toBe(key)
    expect(hash).not.toContain(key)
  })

  it("produces a 64-character hex string (SHA-256)", async () => {
    const hash = await hashApiKey("vx_abc123")
    expect(hash).toMatch(/^[0-9a-f]{64}$/)
  })
})

describe("apiKeyPrefix", () => {
  it("returns only a short, non-secret prefix of the raw key", () => {
    const key = "vx_abcdefghijklmnopqrstuvwxyz"
    const prefix = apiKeyPrefix(key)
    expect(prefix.length).toBe(10)
    expect(key.startsWith(prefix)).toBe(true)
    // The prefix must not leak the full secret
    expect(prefix.length).toBeLessThan(key.length)
  })
})

describe("formatNumber", () => {
  it("formats small numbers as-is", () => {
    expect(formatNumber(42)).toBe("42")
  })
  it("formats thousands with K suffix", () => {
    expect(formatNumber(1500)).toBe("1.5K")
  })
  it("formats millions with M suffix", () => {
    expect(formatNumber(2_500_000)).toBe("2.5M")
  })
  it("formats billions with B suffix", () => {
    expect(formatNumber(3_200_000_000)).toBe("3.2B")
  })
})

describe("formatBytes", () => {
  it("formats bytes under 1KB as-is", () => {
    expect(formatBytes(512)).toBe("512 B")
  })
  it("formats KB", () => {
    expect(formatBytes(2048)).toBe("2.0 KB")
  })
  it("formats MB", () => {
    expect(formatBytes(5 * 1024 ** 2)).toBe("5.0 MB")
  })
  it("formats GB", () => {
    expect(formatBytes(3 * 1024 ** 3)).toBe("3.0 GB")
  })
})

describe("formatDuration", () => {
  it("formats seconds under a minute", () => {
    expect(formatDuration(45)).toBe("0:45")
  })
  it("formats minutes and seconds", () => {
    expect(formatDuration(125)).toBe("2:05")
  })
  it("pads seconds under 10", () => {
    expect(formatDuration(61)).toBe("1:01")
  })
})

describe("truncate", () => {
  it("leaves short text unchanged", () => {
    expect(truncate("hello", 10)).toBe("hello")
  })
  it("truncates long text with an ellipsis", () => {
    expect(truncate("hello world", 5)).toBe("hello…")
  })
})

describe("suggestEmailCorrection", () => {
  it("suggests a fix for a common domain typo", () => {
    expect(suggestEmailCorrection("user@gmial.com")).toBe("user@gmail.com")
  })
  it("returns null for already-correct common domains", () => {
    expect(suggestEmailCorrection("user@gmail.com")).toBeNull()
  })
  it("returns null for domains too different to guess confidently", () => {
    expect(suggestEmailCorrection("user@my-custom-company-domain.com")).toBeNull()
  })
  it("returns null for malformed input without an @ sign", () => {
    expect(suggestEmailCorrection("not-an-email")).toBeNull()
  })
})
