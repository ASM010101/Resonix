import { NextResponse } from "next/server"
import { z } from "zod"
import { db } from "@/lib/db"
import { modelClient } from "@/lib/model-client"
import { rateLimit, rateLimitResponse } from "@/lib/rate-limit"
import { hashApiKey } from "@/lib/utils"
import {
  completeUsage,
  isQuotaExceeded,
  releaseUsage,
  reserveUsage,
} from "@/lib/usage"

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

  let reservation
  try {
    reservation = await reserveUsage({
      userId: user.id,
      charsLimit: user.charsLimit,
      text,
      voiceId,
      modelId: "kokoro",
    })
  } catch (error) {
    if (isQuotaExceeded(error)) {
      return NextResponse.json(
        { error: { message: "Monthly character limit exceeded", type: "rate_limit_error", code: "char_limit_exceeded" } },
        { status: 429 },
      )
    }
    console.error("Unable to reserve API quota", error)
    return NextResponse.json(
      { error: { message: "Usage service unavailable", type: "server_error" } },
      { status: 503 },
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

    await completeUsage(reservation, {
      durationSeconds: result.duration_seconds,
      modelId: result.model_used,
    })

    return NextResponse.json({
      id: reservation.generationId,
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
    console.error("TTS generation failed", error)
    await releaseUsage(reservation, error).catch((releaseError) => {
      console.error("Failed to release API quota", releaseError)
    })
    return NextResponse.json(
      { error: { message: "Generation service unavailable", type: "server_error" } },
      { status: 503 },
    )
  }
}
