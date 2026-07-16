import { NextResponse } from "next/server"
import { stripe, planFromPriceId, PLANS } from "@/lib/stripe"
import { db } from "@/lib/db"
import Stripe from "stripe"

export async function POST(req: Request) {
  const body = await req.text()
  const signature = req.headers.get("stripe-signature")

  if (!signature) {
    return NextResponse.json({ error: "Missing signature" }, { status: 400 })
  }

  let event: Stripe.Event
  try {
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET
    if (!webhookSecret) {
      console.error("STRIPE_WEBHOOK_SECRET is not configured")
      return NextResponse.json({ error: "Webhook not configured" }, { status: 500 })
    }
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret)
  } catch (err) {
    console.error("Stripe webhook signature verification failed:", err)
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 })
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session
        if (session.mode !== "subscription" || !session.subscription) break

        const subscription = await stripe.subscriptions.retrieve(session.subscription as string)
        const priceId = subscription.items.data[0]?.price.id
        if (!priceId) break

        const planInfo = planFromPriceId(priceId)
        if (!planInfo) break

        const userId = session.metadata?.userId
        if (!userId) break

        await db.user.update({
          where: { id: userId },
          data: {
            plan: planInfo.plan,
            charsLimit: planInfo.charsLimit,
            stripeSubscriptionId: subscription.id,
            stripePriceId: priceId,
            stripeCurrentPeriodEnd: new Date(subscription.current_period_end * 1000),
          },
        })
        break
      }

      case "invoice.payment_succeeded": {
        const invoice = event.data.object as Stripe.Invoice
        if (!invoice.subscription) break

        const subscription = await stripe.subscriptions.retrieve(invoice.subscription as string)
        const priceId = subscription.items.data[0]?.price.id
        if (!priceId) break

        const planInfo = planFromPriceId(priceId)
        if (!planInfo) break

        // Find user by subscription ID and update period + reset usage
        const user = await db.user.findUnique({ where: { stripeSubscriptionId: subscription.id } })
        if (!user) break

        const now = new Date()
        await db.user.update({
          where: { id: user.id },
          data: {
            plan: planInfo.plan,
            charsLimit: planInfo.charsLimit,
            stripePriceId: priceId,
            stripeCurrentPeriodEnd: new Date(subscription.current_period_end * 1000),
          },
        })

        // Reset monthly usage on renewal
        await db.usageRecord.upsert({
          where: { userId_month_year: { userId: user.id, month: now.getMonth() + 1, year: now.getFullYear() } },
          update: { chars: 0 },
          create: { userId: user.id, month: now.getMonth() + 1, year: now.getFullYear(), chars: 0 },
        })
        break
      }

      case "customer.subscription.updated": {
        const subscription = event.data.object as Stripe.Subscription
        const priceId = subscription.items.data[0]?.price.id
        if (!priceId) break

        const user = await db.user.findUnique({ where: { stripeSubscriptionId: subscription.id } })
        if (!user) break

        if (subscription.status === "active") {
          const planInfo = planFromPriceId(priceId)
          if (planInfo) {
            await db.user.update({
              where: { id: user.id },
              data: {
                plan: planInfo.plan,
                charsLimit: planInfo.charsLimit,
                stripePriceId: priceId,
                stripeCurrentPeriodEnd: new Date(subscription.current_period_end * 1000),
              },
            })
          }
        } else if (subscription.status === "canceled" || subscription.status === "unpaid") {
          await db.user.update({
            where: { id: user.id },
            data: {
              plan: "FREE",
              charsLimit: PLANS.FREE.charsLimit,
              stripePriceId: null,
              stripeSubscriptionId: null,
              stripeCurrentPeriodEnd: null,
            },
          })
        }
        break
      }

      case "customer.subscription.deleted": {
        const subscription = event.data.object as Stripe.Subscription
        const user = await db.user.findUnique({ where: { stripeSubscriptionId: subscription.id } })
        if (!user) break

        await db.user.update({
          where: { id: user.id },
          data: {
            plan: "FREE",
            charsLimit: PLANS.FREE.charsLimit,
            stripePriceId: null,
            stripeSubscriptionId: null,
            stripeCurrentPeriodEnd: null,
          },
        })
        break
      }
    }
  } catch (err) {
    console.error("Stripe webhook handler error:", err)
    return NextResponse.json({ error: "Webhook handler failed" }, { status: 500 })
  }

  return NextResponse.json({ received: true })
}
