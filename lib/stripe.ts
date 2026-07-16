import Stripe from "stripe"

let _stripe: Stripe | null = null

export function getStripe(): Stripe {
  if (!_stripe) {
    const key = process.env.STRIPE_SECRET_KEY
    if (!key) throw new Error("STRIPE_SECRET_KEY is not set")
    _stripe = new Stripe(key, { apiVersion: "2025-02-24.acacia", typescript: true })
  }
  return _stripe
}

/** @deprecated Use getStripe() — kept for backward compat */
export const stripe = new Proxy({} as Stripe, {
  get(_, prop) { return (getStripe() as unknown as Record<string | symbol, unknown>)[prop] },
})

export const PLANS = {
  FREE: {
    name: "Free",
    charsLimit: 10_000,
    priceId: null,
  },
  PRO: {
    name: "Pro",
    charsLimit: 1_000_000,
    monthlyPriceId: process.env.STRIPE_PRO_MONTHLY_PRICE_ID || "",
    yearlyPriceId: process.env.STRIPE_PRO_YEARLY_PRICE_ID || "",
  },
  ENTERPRISE: {
    name: "Enterprise",
    charsLimit: 999_999_999,
    monthlyPriceId: process.env.STRIPE_ENTERPRISE_MONTHLY_PRICE_ID || "",
    yearlyPriceId: process.env.STRIPE_ENTERPRISE_YEARLY_PRICE_ID || "",
  },
} as const

export function planFromPriceId(priceId: string): { plan: "PRO" | "ENTERPRISE"; charsLimit: number } | null {
  if (!priceId) return null
  if (priceId === PLANS.PRO.monthlyPriceId || priceId === PLANS.PRO.yearlyPriceId) {
    return { plan: "PRO", charsLimit: PLANS.PRO.charsLimit }
  }
  if (priceId === PLANS.ENTERPRISE.monthlyPriceId || priceId === PLANS.ENTERPRISE.yearlyPriceId) {
    return { plan: "ENTERPRISE", charsLimit: PLANS.ENTERPRISE.charsLimit }
  }
  return null
}
