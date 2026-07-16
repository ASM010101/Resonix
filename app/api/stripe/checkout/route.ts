import { auth, currentUser } from "@/lib/auth"
import { NextResponse } from "next/server"
import { z } from "zod"
import { db } from "@/lib/db"
import { stripe, PLANS } from "@/lib/stripe"

const schema = z.object({
  priceId: z.string().min(1),
})

export async function POST(req: Request) {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const body = await req.json()
  const parsed = schema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: "Invalid price" }, { status: 400 })

  const { priceId } = parsed.data
  const allowedPriceIds = new Set([
    PLANS.PRO.monthlyPriceId,
    PLANS.PRO.yearlyPriceId,
    PLANS.ENTERPRISE.monthlyPriceId,
    PLANS.ENTERPRISE.yearlyPriceId,
  ].filter(Boolean))
  if (!allowedPriceIds.has(priceId)) {
    return NextResponse.json({ error: "Invalid price" }, { status: 400 })
  }

  // Get or create user
  let user = await db.user.findUnique({ where: { clerkId: userId } })
  if (!user) {
    const clerkUser = await currentUser()
    if (!clerkUser) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    user = await db.user.create({
      data: {
        clerkId: userId,
        email: clerkUser.emailAddresses[0]?.emailAddress ?? "",
        name: [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(" ") || null,
        imageUrl: clerkUser.imageUrl,
      },
    })
  }

  // Get or create Stripe customer
  let stripeCustomerId = user.stripeCustomerId
  if (!stripeCustomerId) {
    const customer = await stripe.customers.create({
      email: user.email,
      name: user.name ?? undefined,
      metadata: { clerkId: userId, userId: user.id },
    })
    stripeCustomerId = customer.id
    await db.user.update({ where: { id: user.id }, data: { stripeCustomerId } })
  }

  // If user already has an active subscription, redirect to billing portal instead
  if (user.stripeSubscriptionId) {
    const portalSession = await stripe.billingPortal.sessions.create({
      customer: stripeCustomerId,
      return_url: `${process.env.NEXT_PUBLIC_APP_URL}/settings`,
    })
    return NextResponse.json({ url: portalSession.url })
  }

  // Create checkout session
  const session = await stripe.checkout.sessions.create({
    customer: stripeCustomerId,
    mode: "subscription",
    payment_method_types: ["card"],
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: `${process.env.NEXT_PUBLIC_APP_URL}/settings?billing=success`,
    cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/pricing?billing=cancelled`,
    metadata: { userId: user.id, clerkId: userId },
    subscription_data: {
      metadata: { userId: user.id, clerkId: userId },
    },
  })

  return NextResponse.json({ url: session.url })
}
