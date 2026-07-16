import { describe, it, expect, beforeEach, afterEach, vi } from "vitest"

describe("planFromPriceId", () => {
  const ORIGINAL_ENV = { ...process.env }

  beforeEach(() => {
    process.env.STRIPE_PRO_MONTHLY_PRICE_ID = "price_pro_monthly"
    process.env.STRIPE_PRO_YEARLY_PRICE_ID = "price_pro_yearly"
    process.env.STRIPE_ENTERPRISE_MONTHLY_PRICE_ID = "price_ent_monthly"
    process.env.STRIPE_ENTERPRISE_YEARLY_PRICE_ID = "price_ent_yearly"
    process.env.STRIPE_SECRET_KEY = "sk_test_dummy"
    // Re-import fresh in each test so module-level PLANS picks up the env vars set above
    vi.resetModules()
  })

  afterEach(() => {
    process.env = { ...ORIGINAL_ENV }
  })

  it("resolves a Pro monthly price ID to the PRO plan", async () => {
    const { planFromPriceId, PLANS } = await import("../stripe")
    const result = planFromPriceId("price_pro_monthly")
    expect(result).toEqual({ plan: "PRO", charsLimit: PLANS.PRO.charsLimit })
  })

  it("resolves an Enterprise yearly price ID to the ENTERPRISE plan", async () => {
    const { planFromPriceId, PLANS } = await import("../stripe")
    const result = planFromPriceId("price_ent_yearly")
    expect(result).toEqual({ plan: "ENTERPRISE", charsLimit: PLANS.ENTERPRISE.charsLimit })
  })

  it("returns null for an unrecognized price ID (fails closed, not open)", async () => {
    const { planFromPriceId } = await import("../stripe")
    const result = planFromPriceId("price_totally_made_up")
    expect(result).toBeNull()
  })

  it("returns null for an empty string", async () => {
    const { planFromPriceId } = await import("../stripe")
    expect(planFromPriceId("")).toBeNull()
  })
})
