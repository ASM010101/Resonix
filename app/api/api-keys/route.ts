import { auth, currentUser } from "@/lib/auth"
import { NextResponse } from "next/server"
import { z } from "zod"
import { db } from "@/lib/db"
import { generateApiKey, hashApiKey, apiKeyPrefix } from "@/lib/utils"

type ApiKeyRecord = {
  id: string
  key: string
  keyPrefix: string
  [k: string]: unknown
}

/** Never return the stored hash to the client — only the safe display prefix. */
function toPublicApiKey(k: ApiKeyRecord) {
  const { key, ...rest } = k
  void key
  return { ...rest, key: `${rest.keyPrefix ?? ""}${"*".repeat(20)}` }
}

export async function GET() {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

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

  const keys = await db.apiKey.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
  })

  return NextResponse.json({
    keys: keys.map(toPublicApiKey),
  })
}

const createSchema = z.object({ name: z.string().min(1).max(100) })

export async function POST(req: Request) {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const body = await req.json()
  const parsed = createSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: "Invalid request" }, { status: 400 })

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

  // Generate the raw key, but only ever store its hash + a display prefix.
  const rawKey = generateApiKey()
  const hashedKey = await hashApiKey(rawKey)
  const prefix = apiKeyPrefix(rawKey)

  const apiKey = await db.apiKey.create({
    data: { userId: user.id, name: parsed.data.name, key: hashedKey, keyPrefix: prefix },
  })

  return NextResponse.json({
    key: rawKey, // Full raw key — shown only once, never persisted or returned again
    apiKey: toPublicApiKey(apiKey as ApiKeyRecord),
  })
}
