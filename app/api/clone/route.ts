import { auth, currentUser } from "@/lib/auth"
import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { rateLimit, rateLimitResponse } from "@/lib/rate-limit"
import {
  completeUsage,
  isQuotaExceeded,
  releaseUsage,
  reserveUsage,
} from "@/lib/usage"

const CLONE_URL = process.env.CHATTERBOX_SERVER_URL ?? "http://localhost:8881"
const CLONE_API_KEY = process.env.MODEL_SERVER_API_KEY ?? ""
function cloneHeaders(): Record<string, string> {
  if (!CLONE_API_KEY) {
    throw new Error("MODEL_SERVER_API_KEY is required to call the clone service")
  }
  return { Authorization: `Bearer ${CLONE_API_KEY}` }
}

export async function POST(req: Request) {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const rl = await rateLimit(userId, "generate")
  if (!rl.success) return rateLimitResponse(rl)

  let formData: FormData
  try {
    formData = await req.formData()
  } catch {
    return NextResponse.json({ error: "Invalid multipart request" }, { status: 400 })
  }

  const text            = (formData.get("text") as string | null)?.trim()
  const voiceProfileId  = formData.get("voiceProfileId") as string | null   // saved profile
  const referenceAudio  = formData.get("referenceAudio") as File | null      // one-shot upload

  if (!text) return NextResponse.json({ error: "text is required" }, { status: 400 })
  if (!voiceProfileId && !referenceAudio)
    return NextResponse.json({ error: "Provide voiceProfileId or referenceAudio" }, { status: 400 })
  if (text.length > 2000) return NextResponse.json({ error: "text must be ≤ 2000 characters" }, { status: 400 })
  if (referenceAudio) {
    if (!referenceAudio.type.startsWith("audio/")) {
      return NextResponse.json({ error: "referenceAudio must be an audio file" }, { status: 400 })
    }
    if (referenceAudio.size > 10 * 1024 * 1024) {
      return NextResponse.json({ error: "referenceAudio must be 10 MB or smaller" }, { status: 413 })
    }
  }

  // Ensure user exists in DB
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

  // If using a saved profile, verify it belongs to this user
  if (voiceProfileId) {
    const profile = await db.customVoice.findFirst({
      where: { id: voiceProfileId, userId: user.id, status: "READY" },
    })
    if (!profile) return NextResponse.json({ error: "Voice profile not found or not ready" }, { status: 404 })
  }

  let reservation
  try {
    reservation = await reserveUsage({
      userId: user.id,
      charsLimit: user.charsLimit,
      text,
      voiceId: voiceProfileId ?? "one-shot-clone",
      modelId: "resonix-clone",
    })
  } catch (error) {
    if (isQuotaExceeded(error)) {
      return NextResponse.json({ error: "Monthly character limit exceeded." }, { status: 429 })
    }
    console.error("Unable to reserve clone quota", error)
    return NextResponse.json({ error: "Usage service unavailable" }, { status: 503 })
  }

  // Build upstream form — pass profile_id OR file
  const upstream = new FormData()
  upstream.append("text", text)

  if (voiceProfileId) {
    upstream.append("profile_id", voiceProfileId)
  } else if (referenceAudio) {
    upstream.append("reference_audio", referenceAudio, referenceAudio.name)
  }

  let wavBuffer: ArrayBuffer
  let generationMs: number
  try {
    const t0 = Date.now()
    const res = await fetch(`${CLONE_URL}/v1/audio/clone`, {
      method: "POST",
      headers: cloneHeaders(),
      body: upstream,
      signal: AbortSignal.timeout(180_000),
    })
    generationMs = Date.now() - t0

    if (!res.ok) {
      const detail = await res.text().catch(() => res.statusText)
      throw new Error(`Clone service returned ${res.status}: ${detail}`)
    }
    wavBuffer = await res.arrayBuffer()
  } catch (error) {
    console.error("Voice clone generation failed", error)
    await releaseUsage(reservation, error).catch((releaseError) => {
      console.error("Failed to release clone quota", releaseError)
    })
    return NextResponse.json({ error: "Voice clone engine unavailable. Please try again shortly." }, { status: 503 })
  }

  const audio_base64 = Buffer.from(wavBuffer).toString("base64")
  const duration_seconds = parseFloat(((wavBuffer.byteLength - 44) / (24000 * 2)).toFixed(2))

  await completeUsage(reservation, { durationSeconds: duration_seconds })

  return NextResponse.json({
    id: reservation.generationId,
    audioBase64: audio_base64,
    durationSeconds: duration_seconds,
    charCount: text.length,
    generationMs,
    modelUsed: "resonix-clone",
  })
}
