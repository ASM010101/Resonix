import { NextResponse } from "next/server"
import { z } from "zod"
import { db } from "@/lib/db"
import { modelClient } from "@/lib/model-client"
import { rateLimit, rateLimitResponse } from "@/lib/rate-limit"
import { hashApiKey } from "@/lib/utils"

const schema = z.object({
  text: z.string().min(1).max(5000),
  voiceId: z.string().default("af_heart"),
  speed: z.number().min(0.25).max(4.0).default(1.0),
  volume: z.number().min(0.1).max(3.0).optional(),
  responseFormat: z.enum(["mp3", "wav", "opus", "flac"]).default("wav"),
})

async function authenticateApiKey(req: Request) {
  const authHeader = req.headers.get("authorization")
  if (!authHeader?.startsWith("Bearer ")) return null
  const rawKey = authHeader.slice(7)
  if (!rawKey) return null
  const hashedKey = await hashApiKey(rawKey)
  const apiKey = await db.apiKey.findUnique({
    where: { key: hashedKey, isActive: true },
    include: { user: true },
  })
  if (!apiKey) return null
  await db.apiKey.update({ where: { id: apiKey.id }, data: { lastUsedAt: new Date(), requestCount: { increment: 1 } } })
  return apiKey.user
}

export async function POST(req: Request) {
  const user = await authenticateApiKey(req)
  if (!user) {
    return NextResponse.json(
      { error: { message: "Invalid API key", type: "authentication_error", code: "invalid_api_key" } },
      { status: 401 },
    )
  }

  // Rate limit by user ID
  const rl = await rateLimit(user.id, "api")
  if (!rl.success) return rateLimitResponse(rl)

  const body = await req.json().catch(() => null)
  const parsed = schema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: { message: "Invalid request parameters", type: "invalid_request_error", details: parsed.error.flatten() } },
      { status: 400 },
    )
  }

  const { text, voiceId, speed, volume, responseFormat } = parsed.data

  // Check char limit
  const now = new Date()
  const monthUsage = await db.usageRecord.findUnique({
    where: { userId_month_year: { userId: user.id, month: now.getMonth() + 1, year: now.getFullYear() } },
  })
  if ((monthUsage?.chars ?? 0) + text.length > user.charsLimit) {
    return NextResponse.json(
      { error: { message: "Monthly character limit exceeded. Upgrade your plan at https://resonix.ai/pricing", type: "rate_limit_error", code: "char_limit_exceeded" } },
      { status: 429 },
    )
  }

  try {
    const result = await modelClient.generateSpeech({
      text,
      voice_id: voiceId,
      speed,
      volume,
      response_format: responseFormat,
    })

    // Update usage — must succeed for billing accuracy
    await Promise.all([
      db.usageRecord.upsert({
        where: { userId_month_year: { userId: user.id, month: now.getMonth() + 1, year: now.getFullYear() } },
        update: { chars: { increment: text.length } },
        create: { userId: user.id, month: now.getMonth() + 1, year: now.getFullYear(), chars: text.length },
      }),
      db.generation.create({
        data: {
          userId: user.id, text, voiceId, modelId: result.model_used,
          charCount: text.length, status: "DONE",
          durationSeconds: result.duration_seconds,
        },
      }),
    ])

    return NextResponse.json({
      id: `gen_${Date.now()}`,
      audio: result.audio_base64,
      duration_seconds: result.duration_seconds,
      characters_used: text.length,
      model: result.model_used,
      format: responseFormat,
    }, {
      headers: {
        "X-RateLimit-Remaining": String(rl.remaining),
      },
    })
  } catch (error) {
    console.error("TTS generation failed:", error)
    return NextResponse.json(
      { error: { message: "Generation failed", type: "server_error" } },
      { status: 500 },
    )
  }
}
