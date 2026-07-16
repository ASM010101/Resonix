import { Webhook } from "svix"
import { headers } from "next/headers"
import type { WebhookEvent } from "@clerk/nextjs/server"
import { db } from "@/lib/db"

export async function POST(req: Request) {
  const WEBHOOK_SECRET = process.env.CLERK_WEBHOOK_SECRET
  if (!WEBHOOK_SECRET) throw new Error("Missing CLERK_WEBHOOK_SECRET")

  const headerPayload = await headers()
  const svix_id = headerPayload.get("svix-id")
  const svix_timestamp = headerPayload.get("svix-timestamp")
  const svix_signature = headerPayload.get("svix-signature")

  if (!svix_id || !svix_timestamp || !svix_signature) {
    return new Response("Missing svix headers", { status: 400 })
  }

  const payload = await req.json()
  const body = JSON.stringify(payload)

  const wh = new Webhook(WEBHOOK_SECRET)
  let evt: WebhookEvent
  try {
    evt = wh.verify(body, { "svix-id": svix_id, "svix-timestamp": svix_timestamp, "svix-signature": svix_signature }) as WebhookEvent
  } catch {
    return new Response("Invalid signature", { status: 400 })
  }

  if (evt.type === "user.created" || evt.type === "user.updated") {
    const email = evt.data.email_addresses[0]?.email_address
    if (!email) return new Response("User has no email address", { status: 422 })

    const profile = {
      email,
      name: [evt.data.first_name, evt.data.last_name].filter(Boolean).join(" ") || null,
      imageUrl: evt.data.image_url,
    }
    await db.user.upsert({
      where: { clerkId: evt.data.id },
      update: profile,
      create: { clerkId: evt.data.id, ...profile },
    })
  }

  if (evt.type === "user.deleted" && evt.data.id) {
    await db.user.deleteMany({ where: { clerkId: evt.data.id } })
  }

  return new Response("OK", { status: 200 })
}
