import { auth } from "@/lib/auth"
import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { rateLimit, rateLimitResponse } from "@/lib/rate-limit"

const CLONE_URL = process.env.CHATTERBOX_SERVER_URL ?? "http://localhost:8881"
const CLONE_API_KEY = process.env.MODEL_SERVER_API_KEY ?? ""

export const dynamic = "force-dynamic"

/**
 * POST /api/clone/stream
 * Proxies the sentence-streaming endpoint on the voice engine.
 * Response: application/octet-stream with length-prefixed WAV chunks.
 * Wire format per chunk: [4 bytes LE: length][WAV bytes]
 */
export async function POST(req: Request) {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const rl = await rateLimit(userId, "stream")
  if (!rl.success) return rateLimitResponse(rl)

  let formData: FormData
  try {
    formData = await req.formData()
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 })
  }

  const text          = (formData.get("text") as string | null)?.trim()
  const voiceProfileId = formData.get("voiceProfileId") as string | null

  if (!text)          return NextResponse.json({ error: "text is required" }, { status: 422 })
  if (!voiceProfileId) return NextResponse.json({ error: "voiceProfileId is required" }, { status: 422 })
  if (text.length > 2000) return NextResponse.json({ error: "text must be ≤ 2000 characters" }, { status: 422 })

  // Resolve internal DB user id (CustomVoice.userId is the DB id, not Clerk id)
  const user = await db.user.findUnique({ where: { clerkId: userId } })
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  // Verify profile ownership
  const profile = await db.customVoice.findFirst({
    where: { id: voiceProfileId, userId: user.id, status: "READY" },
    select: { id: true },
  })
  if (!profile) return NextResponse.json({ error: "Voice profile not found" }, { status: 404 })

  // Char-limit check (mirrors the non-streaming /api/clone route)
  const now0 = new Date()
  const monthUsage = await db.usageRecord.findUnique({
    where: { userId_month_year: { userId: user.id, month: now0.getMonth() + 1, year: now0.getFullYear() } },
  })
  if ((monthUsage?.chars ?? 0) + text.length > user.charsLimit) {
    return NextResponse.json({ error: "Monthly character limit exceeded." }, { status: 429 })
  }

  // Forward to internal voice engine
  const upstream_fd = new FormData()
  upstream_fd.append("text", text)
  upstream_fd.append("profile_id", voiceProfileId)

  let upstream: Response
  try {
    upstream = await fetch(`${CLONE_URL}/v1/audio/clone/stream`, {
      method: "POST",
      headers: CLONE_API_KEY ? { Authorization: `Bearer ${CLONE_API_KEY}` } : {},
      body: upstream_fd,
    })
  } catch {
    return NextResponse.json({ error: "Voice engine unavailable" }, { status: 503 })
  }

  if (!upstream.ok) {
    const detail = await upstream.text().catch(() => "generation failed")
    return NextResponse.json({ error: detail }, { status: upstream.status })
  }

  const sampleRate = parseInt(upstream.headers.get("X-Sample-Rate") ?? "24000", 10)
  const sentenceCount = upstream.headers.get("X-Sentence-Count") ?? "1"

  // Wrap the stream: tee it so we can measure total bytes for usage tracking
  const [browserStream, countStream] = upstream.body!.tee()

  // Fire-and-forget: consume countStream to measure duration, then write DB records
  void (async () => {
    try {
      let totalPcmBytes = 0
      const reader = countStream.getReader()
      // Each chunk is [4-byte LE length][WAV bytes]; WAV header = 44 bytes
      let pending = new Uint8Array(0)
      const append = (a: Uint8Array, b: Uint8Array) => { const o = new Uint8Array(a.length + b.length); o.set(a); o.set(b, a.length); return o }
      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        pending = append(pending, value)
        while (pending.length >= 4) {
          const chunkLen = new DataView(pending.buffer, pending.byteOffset).getUint32(0, true)
          if (pending.length < 4 + chunkLen) break
          totalPcmBytes += Math.max(0, chunkLen - 44)
          pending = pending.slice(4 + chunkLen)
        }
      }
      const durationSeconds = totalPcmBytes / (sampleRate * 2)
      const now = new Date()
      await Promise.all([
        db.generation.create({
          data: {
            userId: user.id,
            text,
            voiceId: voiceProfileId,
            modelId: "resonix-clone",
            charCount: text.length,
            status: "DONE",
            durationSeconds: parseFloat(durationSeconds.toFixed(2)),
          },
        }),
        db.usageRecord.upsert({
          where: { userId_month_year: { userId: user.id, month: now.getMonth() + 1, year: now.getFullYear() } },
          update: { chars: { increment: text.length } },
          create: { userId: user.id, month: now.getMonth() + 1, year: now.getFullYear(), chars: text.length },
        }),
      ])
    } catch { /* non-critical — don't break the stream */ }
  })()

  return new Response(browserStream, {
    headers: {
      "Content-Type": "application/octet-stream",
      "X-Sample-Rate": String(sampleRate),
      "X-Sentence-Count": sentenceCount,
      "Cache-Control": "no-cache",
    },
  })
}
