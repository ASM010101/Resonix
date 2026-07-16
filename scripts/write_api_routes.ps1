$base = "C:\Users\amash\OneDrive\Desktop\Voxentra AI"

# Health route
$health = @'
import { NextResponse } from "next/server"
import { modelClient } from "@/lib/model-client"

export async function GET() {
  const modelOnline = await modelClient.healthCheck()
  return NextResponse.json({
    status: "ok",
    modelServer: modelOnline ? "online" : "offline",
    timestamp: new Date().toISOString(),
  })
}
'@
Set-Content -Path "$base\app\api\health\route.ts" -Value $health -Encoding UTF8
Write-Host "health done"

# TTS generate route
$ttsGenerate = @'
import { auth } from "@clerk/nextjs/server"
import { NextResponse } from "next/server"
import { z } from "zod"
import { db } from "@/lib/db"
import { modelClient } from "@/lib/model-client"

const schema = z.object({
  text: z.string().min(1).max(5000),
  voiceId: z.string().default("af_heart"),
  modelId: z.string().default("kokoro"),
  speed: z.number().min(0.5).max(2.0).default(1.0),
  pitch: z.number().min(-10).max(10).default(0),
  emotion: z.string().default("neutral"),
  language: z.string().default("en"),
})

export async function POST(req: Request) {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const body = await req.json()
  const parsed = schema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: "Invalid request", details: parsed.error.flatten() }, { status: 400 })

  const { text, voiceId, modelId, speed, pitch, emotion } = parsed.data

  // Get user from DB
  const user = await db.user.findUnique({ where: { clerkId: userId } })
  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 })

  // Check char limit
  const currentMonth = new Date().getMonth() + 1
  const currentYear = new Date().getFullYear()
  const monthUsage = await db.usageRecord.findUnique({ where: { userId_month_year: { userId: user.id, month: currentMonth, year: currentYear } } })
  const charsUsedThisMonth = monthUsage?.chars ?? 0
  if (charsUsedThisMonth + text.length > user.charsLimit) {
    return NextResponse.json({ error: "Monthly character limit exceeded. Please upgrade your plan." }, { status: 429 })
  }

  // Create pending generation record
  const generation = await db.generation.create({
    data: { userId: user.id, text, voiceId, modelId, charCount: text.length, status: "PROCESSING" },
  })

  try {
    // Call model server
    const result = await modelClient.generateSpeech({ text, voice_id: voiceId, model_id: modelId, speed, pitch, emotion })

    // Update generation record
    await db.generation.update({
      where: { id: generation.id },
      data: { status: "DONE", durationSeconds: result.duration_seconds, audioUrl: result.audio_url ?? null },
    })

    // Update usage
    await db.usageRecord.upsert({
      where: { userId_month_year: { userId: user.id, month: currentMonth, year: currentYear } },
      update: { chars: { increment: text.length } },
      create: { userId: user.id, month: currentMonth, year: currentYear, chars: text.length },
    })

    return NextResponse.json({
      id: generation.id,
      audioBase64: result.audio_base64,
      audioUrl: result.audio_url,
      durationSeconds: result.duration_seconds,
      charCount: text.length,
      modelUsed: result.model_used,
    })
  } catch (error) {
    await db.generation.update({ where: { id: generation.id }, data: { status: "FAILED", errorMessage: String(error) } })
    return NextResponse.json({ error: "Generation failed. Please try again." }, { status: 500 })
  }
}
'@
Set-Content -Path "$base\app\api\tts\generate\route.ts" -Value $ttsGenerate -Encoding UTF8
Write-Host "tts-generate done"

# TTS stream route
$ttsStream = @'
import { auth } from "@clerk/nextjs/server"
import { z } from "zod"
import { modelClient } from "@/lib/model-client"

const schema = z.object({
  text: z.string().min(1).max(5000),
  voiceId: z.string().default("af_heart"),
  modelId: z.string().default("kokoro"),
  speed: z.number().min(0.5).max(2.0).default(1.0),
  pitch: z.number().min(-10).max(10).default(0),
  emotion: z.string().default("neutral"),
})

export async function POST(req: Request) {
  const { userId } = await auth()
  if (!userId) return new Response("Unauthorized", { status: 401 })

  const body = await req.json()
  const parsed = schema.safeParse(body)
  if (!parsed.success) return new Response("Invalid request", { status: 400 })

  try {
    const stream = await modelClient.streamSpeech({
      text: parsed.data.text,
      voice_id: parsed.data.voiceId,
      model_id: parsed.data.modelId,
      speed: parsed.data.speed,
      pitch: parsed.data.pitch,
      emotion: parsed.data.emotion,
    })
    return new Response(stream, {
      headers: {
        "Content-Type": "audio/wav",
        "Transfer-Encoding": "chunked",
        "Cache-Control": "no-cache",
      },
    })
  } catch (error) {
    return new Response(`Stream error: ${error}`, { status: 500 })
  }
}
'@
Set-Content -Path "$base\app\api\tts\stream\route.ts" -Value $ttsStream -Encoding UTF8
Write-Host "tts-stream done"

# Voices route
$voices = @'
import { NextResponse } from "next/server"

const BUILTIN_VOICES = [
  { id: "af_heart", name: "Aria", language: "en", gender: "female", modelId: "kokoro", tags: ["warm", "professional"] },
  { id: "af_nova", name: "Nova", language: "en", gender: "female", modelId: "kokoro", tags: ["bright", "energetic"] },
  { id: "am_atlas", name: "Atlas", language: "en", gender: "male", modelId: "kokoro", tags: ["deep", "authoritative"] },
  { id: "af_luna", name: "Luna", language: "en", gender: "female", modelId: "kokoro", tags: ["calm", "soothing"] },
  { id: "am_echo", name: "Echo", language: "en", gender: "male", modelId: "kokoro", tags: ["clear", "neutral"] },
  { id: "af_river", name: "River", language: "en", gender: "neutral", modelId: "kokoro", tags: ["gentle", "natural"] },
  { id: "am_sage", name: "Sage", language: "en", gender: "male", modelId: "kokoro", tags: ["wise", "measured"] },
  { id: "af_ember", name: "Ember", language: "en", gender: "female", modelId: "kokoro", tags: ["passionate", "dramatic"] },
  { id: "bf_alice", name: "Alice", language: "en-GB", gender: "female", modelId: "kokoro", tags: ["british", "refined"] },
  { id: "bm_daniel", name: "Daniel", language: "en-GB", gender: "male", modelId: "kokoro", tags: ["british", "formal"] },
]

export async function GET() {
  return NextResponse.json(BUILTIN_VOICES)
}
'@
Set-Content -Path "$base\app\api\voices\route.ts" -Value $voices -Encoding UTF8
Write-Host "voices route done"

# API Keys route
$apiKeys = @'
import { auth } from "@clerk/nextjs/server"
import { NextResponse } from "next/server"
import { z } from "zod"
import { db } from "@/lib/db"
import { generateApiKey } from "@/lib/utils"

function maskKey(key: string) {
  const parts = key.split("_")
  if (parts.length < 2) return key
  return `${parts[0]}_${"*".repeat(20)}${parts[1].slice(-4)}`
}

export async function GET() {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const user = await db.user.findUnique({ where: { clerkId: userId } })
  if (!user) return NextResponse.json({ keys: [] })

  const keys = await db.apiKey.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
  })

  return NextResponse.json({
    keys: keys.map((k) => ({ ...k, key: maskKey(k.key) })),
  })
}

const createSchema = z.object({ name: z.string().min(1).max(100) })

export async function POST(req: Request) {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const body = await req.json()
  const parsed = createSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: "Invalid request" }, { status: 400 })

  const user = await db.user.findUnique({ where: { clerkId: userId } })
  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 })

  const rawKey = generateApiKey()
  const apiKey = await db.apiKey.create({
    data: { userId: user.id, name: parsed.data.name, key: rawKey },
  })

  return NextResponse.json({
    key: rawKey, // Full key shown only once
    apiKey: { ...apiKey, key: rawKey },
  })
}
'@
Set-Content -Path "$base\app\api\api-keys\route.ts" -Value $apiKeys -Encoding UTF8
Write-Host "api-keys route done"

# API Keys [id] route
$apiKeyId = @'
import { auth } from "@clerk/nextjs/server"
import { NextResponse } from "next/server"
import { db } from "@/lib/db"

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { id } = await params
  const user = await db.user.findUnique({ where: { clerkId: userId } })
  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 })

  const key = await db.apiKey.findFirst({ where: { id, userId: user.id } })
  if (!key) return NextResponse.json({ error: "Key not found" }, { status: 404 })

  await db.apiKey.delete({ where: { id } })
  return NextResponse.json({ success: true })
}
'@
Set-Content -Path "$base\app\api\api-keys\[id]\route.ts" -Value $apiKeyId -Encoding UTF8
Write-Host "api-keys-id done"

# Usage route
$usageRoute = @'
import { auth } from "@clerk/nextjs/server"
import { NextResponse } from "next/server"
import { db } from "@/lib/db"

export async function GET() {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const user = await db.user.findUnique({ where: { clerkId: userId } })
  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 })

  const currentMonth = new Date().getMonth() + 1
  const currentYear = new Date().getFullYear()

  const [monthUsage, recentGenerations, apiKeyStats] = await Promise.all([
    db.usageRecord.findUnique({ where: { userId_month_year: { userId: user.id, month: currentMonth, year: currentYear } } }),
    db.generation.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 10 }),
    db.apiKey.aggregate({ where: { userId: user.id }, _sum: { requestCount: true } }),
  ])

  return NextResponse.json({
    charsUsed: monthUsage?.chars ?? 0,
    charsLimit: user.charsLimit,
    apiRequests: apiKeyStats._sum.requestCount ?? 0,
    recentGenerations,
  })
}
'@
Set-Content -Path "$base\app\api\usage\route.ts" -Value $usageRoute -Encoding UTF8
Write-Host "usage route done"

# Clerk webhook
$webhook = @'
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

  if (evt.type === "user.created") {
    await db.user.create({
      data: {
        clerkId: evt.data.id,
        email: evt.data.email_addresses[0]?.email_address ?? "",
        name: [evt.data.first_name, evt.data.last_name].filter(Boolean).join(" ") || null,
        imageUrl: evt.data.image_url,
      },
    }).catch(() => {}) // Ignore if already exists
  }

  if (evt.type === "user.updated") {
    await db.user.update({
      where: { clerkId: evt.data.id },
      data: {
        email: evt.data.email_addresses[0]?.email_address ?? "",
        name: [evt.data.first_name, evt.data.last_name].filter(Boolean).join(" ") || null,
        imageUrl: evt.data.image_url,
      },
    }).catch(() => {})
  }

  if (evt.type === "user.deleted" && evt.data.id) {
    await db.user.delete({ where: { clerkId: evt.data.id } }).catch(() => {})
  }

  return new Response("OK", { status: 200 })
}
'@
Set-Content -Path "$base\app\api\webhooks\clerk\route.ts" -Value $webhook -Encoding UTF8
Write-Host "webhook done"

Write-Host "All API routes done!"
