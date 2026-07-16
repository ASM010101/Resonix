import { auth, currentUser } from "@/lib/auth"
import { NextResponse } from "next/server"
import { z } from "zod"
import { db } from "@/lib/db"
import { modelClient } from "@/lib/model-client"
import { rateLimit, rateLimitResponse } from "@/lib/rate-limit"

export const dynamic = "force-dynamic"

const POCKET_TTS_VOICES = new Set(["alba", "cosette", "fantine", "eponine", "azelma", "marius", "javert", "jean"])

const schema = z.object({
  text:    z.string().min(1).max(5000),
  voiceId: z.string().default("af_heart"),
  speed:   z.number().min(0.25).max(4.0).default(1.0),
  volume:  z.number().min(0.1).max(3.0).default(1.0),
})

export async function POST(req: Request) {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const rl = await rateLimit(userId, "stream")
  if (!rl.success) return rateLimitResponse(rl)

  const body = await req.json().catch(() => null)
  const parsed = schema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: "Invalid request" }, { status: 400 })

  const { text, voiceId, speed, volume } = parsed.data
  const isPocketTTS = POCKET_TTS_VOICES.has(voiceId)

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

  let upstream: Response
  try {
    upstream = await modelClient.streamSpeech({ text, voice_id: voiceId, speed, volume })
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 503 })
  }

  const modelUsed = isPocketTTS ? "pocket-tts" : "kokoro"

  // For Pocket TTS: tee and track usage. For Kokoro: just pass through.
  if (isPocketTTS) {
    const sampleRate = upstream.headers.get("X-Sample-Rate") ?? "24000"
    const [browserStream, countStream] = upstream.body!.tee()

    // Fire-and-forget usage tracking
    void (async () => {
      try {
        let totalPcmBytes = 0
        const reader = countStream.getReader()
        let pending = new Uint8Array(0)
        const append = (a: Uint8Array, b: Uint8Array) => {
          const o = new Uint8Array(a.length + b.length); o.set(a); o.set(b, a.length); return o
        }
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
        const durationSeconds = totalPcmBytes / (parseInt(sampleRate) * 2)
        const now = new Date()
        await Promise.all([
          db.generation.create({
            data: {
              userId: user!.id, text, voiceId, modelId: modelUsed,
              charCount: text.length, status: "DONE",
              durationSeconds: parseFloat(durationSeconds.toFixed(2)),
            },
          }),
          db.usageRecord.upsert({
            where: { userId_month_year: { userId: user!.id, month: now.getMonth() + 1, year: now.getFullYear() } },
            update: { chars: { increment: text.length } },
            create: { userId: user!.id, month: now.getMonth() + 1, year: now.getFullYear(), chars: text.length },
          }),
        ])
      } catch { /* non-critical */ }
    })()

    return new Response(browserStream, {
      headers: {
        "Content-Type": "application/octet-stream",
        "X-Sample-Rate": sampleRate,
        "X-Model": modelUsed,
        "Cache-Control": "no-cache",
      },
    })
  }

  // Kokoro streaming — collect complete WAV, wrap as single length-prefixed chunk
  // Same wire format as Pocket TTS: [4-byte LE length][WAV data]
  // Kokoro generates fast (<1s) so single-chunk is fine — audio is perfect quality
  const kokoroReader = upstream.body!.getReader()
  const wavChunks: Uint8Array[] = []
  while (true) {
    const { done, value } = await kokoroReader.read()
    if (done) break
    if (value) wavChunks.push(value)
  }

  // Combine all bytes into complete WAV
  let totalLen = 0
  for (const c of wavChunks) totalLen += c.length
  const wavData = new Uint8Array(totalLen)
  let off = 0
  for (const c of wavChunks) { wavData.set(c, off); off += c.length }

  // Fire-and-forget usage tracking
  const durationSeconds = Math.max(0, totalLen - 44) / (24000 * 2)
  void (async () => {
    try {
      const now = new Date()
      await Promise.all([
        db.generation.create({
          data: {
            userId: user!.id, text, voiceId, modelId: modelUsed,
            charCount: text.length, status: "DONE",
            durationSeconds: parseFloat(durationSeconds.toFixed(2)),
          },
        }),
        db.usageRecord.upsert({
          where: { userId_month_year: { userId: user!.id, month: now.getMonth() + 1, year: now.getFullYear() } },
          update: { chars: { increment: text.length } },
          create: { userId: user!.id, month: now.getMonth() + 1, year: now.getFullYear(), chars: text.length },
        }),
      ])
    } catch { /* non-critical */ }
  })()

  // Wrap as single length-prefixed chunk (same format as Pocket TTS)
  const lenBuf = new Uint8Array(4)
  new DataView(lenBuf.buffer).setUint32(0, wavData.length, true)
  const frame = new Uint8Array(4 + wavData.length)
  frame.set(lenBuf, 0)
  frame.set(wavData, 4)

  return new Response(frame, {
    headers: {
      "Content-Type": "application/octet-stream",
      "X-Sample-Rate": "24000",
      "X-Model": modelUsed,
      "Cache-Control": "no-cache",
    },
  })
}
