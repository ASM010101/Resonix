import { auth, currentUser } from "@/lib/auth"
import { NextResponse } from "next/server"
import { z } from "zod"
import { db } from "@/lib/db"
import { modelClient } from "@/lib/model-client"
import { rateLimit, rateLimitResponse } from "@/lib/rate-limit"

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
    const result = await modelClient.generateSpeech({
      text,
      voice_id: voiceId,
      model_id: modelId,
      speed,
      volume,
      response_format: responseFormat,
    })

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
      format: responseFormat,
    })
  } catch (error) {
    await db.generation.update({ where: { id: generation.id }, data: { status: "FAILED", errorMessage: String(error) } })
    return NextResponse.json({ error: "Generation failed. Please try again." }, { status: 500 })
  }
}
