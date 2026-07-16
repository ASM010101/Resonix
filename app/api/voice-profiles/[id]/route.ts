import { auth } from "@/lib/auth"
import { NextResponse } from "next/server"
import { db } from "@/lib/db"

const CLONE_URL = process.env.CHATTERBOX_SERVER_URL ?? "http://localhost:8881"
const CLONE_API_KEY = process.env.MODEL_SERVER_API_KEY ?? ""

// ── DELETE /api/voice-profiles/[id] ──────────────────────────────────────────
export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { id } = await params

  const user = await db.user.findUnique({ where: { clerkId: userId } })
  if (!user) return NextResponse.json({ error: "Not found" }, { status: 404 })

  const profile = await db.customVoice.findFirst({
    where: { id, userId: user.id },
  })
  if (!profile) return NextResponse.json({ error: "Not found" }, { status: 404 })

  // Delete from DB
  await db.customVoice.delete({ where: { id } })

  // Delete from voice engine disk (fire-and-forget — ok if engine is down)
  fetch(`${CLONE_URL}/v1/voice-profiles/${id}`, {
    method: "DELETE",
    headers: CLONE_API_KEY ? { Authorization: `Bearer ${CLONE_API_KEY}` } : {},
  }).catch(() => {})

  return NextResponse.json({ deleted: id })
}
