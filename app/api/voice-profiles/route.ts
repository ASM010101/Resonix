import { auth, currentUser } from "@/lib/auth"
import { NextResponse } from "next/server"
import { db } from "@/lib/db"

const CLONE_URL = process.env.CHATTERBOX_SERVER_URL ?? "http://localhost:8881"
const CLONE_API_KEY = process.env.MODEL_SERVER_API_KEY ?? ""

// ── GET /api/voice-profiles — list user's saved voice profiles ────────────────
export async function GET() {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const user = await db.user.findUnique({ where: { clerkId: userId } })
  if (!user) return NextResponse.json({ profiles: [] })

  const profiles = await db.customVoice.findMany({
    where: { userId: user.id, modelId: "resonix-clone" },
    orderBy: { createdAt: "desc" },
    select: { id: true, name: true, description: true, createdAt: true, status: true },
  })

  return NextResponse.json({ profiles })
}

// ── POST /api/voice-profiles — save a new voice profile ──────────────────────
export async function POST(req: Request) {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  let formData: FormData
  try {
    formData = await req.formData()
  } catch {
    return NextResponse.json({ error: "Invalid multipart request" }, { status: 400 })
  }

  const name = (formData.get("name") as string | null)?.trim()
  const referenceAudio = formData.get("referenceAudio") as File | null

  if (!name) return NextResponse.json({ error: "name is required" }, { status: 400 })
  if (!referenceAudio) return NextResponse.json({ error: "referenceAudio file is required" }, { status: 400 })
  if (name.length > 50) return NextResponse.json({ error: "name must be ≤ 50 characters" }, { status: 400 })

  // Ensure user exists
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

  // Create DB record (PROCESSING while we send to voice engine)
  const profile = await db.customVoice.create({
    data: {
      userId: user.id,
      name,
      modelId: "resonix-clone",
      sampleUrl: "",           // filled in after engine confirms save
      status: "PROCESSING",
    },
  })

  // Send to voice engine to save the reference audio file
  const upstream = new FormData()
  upstream.append("profile_id", profile.id)
  upstream.append("name", name)
  upstream.append("reference_audio", referenceAudio, referenceAudio.name)

  try {
    const res = await fetch(`${CLONE_URL}/v1/voice-profiles`, {
      method: "POST",
      headers: CLONE_API_KEY ? { Authorization: `Bearer ${CLONE_API_KEY}` } : {},
      body: upstream,
      signal: AbortSignal.timeout(30_000),
    })
    if (!res.ok) {
      const detail = await res.text().catch(() => res.statusText)
      await db.customVoice.update({ where: { id: profile.id }, data: { status: "FAILED" } })
      return NextResponse.json({ error: `Engine error: ${detail}` }, { status: 502 })
    }
    const result = await res.json()

    // Mark READY and store the on-disk path in sampleUrl
    await db.customVoice.update({
      where: { id: profile.id },
      data: { status: "READY", sampleUrl: result.audio_path },
    })
  } catch {
    await db.customVoice.update({ where: { id: profile.id }, data: { status: "FAILED" } })
    return NextResponse.json({ error: "Voice clone engine unavailable" }, { status: 503 })
  }

  return NextResponse.json({ id: profile.id, name, status: "READY" })
}
