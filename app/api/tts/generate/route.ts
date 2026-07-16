import { auth, currentUser } from "@/lib/auth"
import { NextResponse } from "next/server"
import { z } from "zod"
import { db } from "@/lib/db"
import { modelClient } from "@/lib/model-client"
import { rateLimit, rateLimitResponse } from "@/lib/rate-limit"
import {
  completeUsage,
  isQuotaExceeded,
  releaseUsage,
  reserveUsage,
} from "@/lib/usage"

const schema = z.object({
  text: z.string().min(1).max(5000),
  voiceId: z.string().default("af_heart"),
  modelId: z.string().default("kokoro"),
  speed: z.number().min(0.25).max(4.0).default(1.0),
  volume: z.number().min(0.1).max(3.0).default(1.0),
  responseFormat: z.enum(["mp3", "wav", "opus", "flac"]).default("wav"),
  language: z.string().default("en"),
})

export async function POST(req: Request) {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const rl = await rateLimit(userId, "generate")
  if (!rl.success) return rateLimitResponse(rl)

  const body = await req.json()
  const parsed = schema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: "Invalid request", details: parsed.error.flatten() }, { status: 400 })

  const { text, voiceId, modelId, speed, volume, responseFormat } = parsed.data

  // Get user from DB — create on-demand if not yet synced via webhook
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

  let reservation
  try {
    reservation = await reserveUsage({
      userId: user.id,
      charsLimit: user.charsLimit,
      text,
      voiceId,
      modelId,
    })
  } catch (error) {
    if (isQuotaExceeded(error)) {
      return NextResponse.json(
        { error: "Monthly character limit exceeded. Please upgrade your plan." },
        { status: 429 },
      )
    }
    console.error("Unable to reserve generation quota", error)
    return NextResponse.json({ error: "Usage service unavailable" }, { status: 503 })
  }

  try {
    // Call model server
    const result = await modelClient.generateSpeech({
      text,
      voice_id: voiceId,
      model_id: modelId,
      speed,
      volume,
      response_format: responseFormat,
    })

    await completeUsage(reservation, {
      durationSeconds: result.duration_seconds,
      audioUrl: result.audio_url ?? null,
      modelId: result.model_used,
    })

    return NextResponse.json({
      id: reservation.generationId,
      audioBase64: result.audio_base64,
      audioUrl: result.audio_url,
      durationSeconds: result.duration_seconds,
      charCount: text.length,
      modelUsed: result.model_used,
      format: responseFormat,
    })
  } catch (error) {
    console.error("TTS generation failed", error)
    await releaseUsage(reservation, error).catch((releaseError) => {
      console.error("Failed to release generation quota", releaseError)
    })
    return NextResponse.json({ error: "Generation failed. Please try again." }, { status: 503 })
  }
}
