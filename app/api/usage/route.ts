import { auth, currentUser } from "@/lib/auth"
import { NextResponse } from "next/server"
import { db } from "@/lib/db"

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

  const currentMonth = new Date().getMonth() + 1
  const currentYear = new Date().getFullYear()

  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)

  const [monthUsage, recentGenerations, chartGenerations, apiKeyStats, voicesCloned] = await Promise.all([
    db.usageRecord.findUnique({ where: { userId_month_year: { userId: user.id, month: currentMonth, year: currentYear } } }),
    db.generation.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 10 }),
    db.generation.findMany({
      where: { userId: user.id, createdAt: { gte: thirtyDaysAgo } },
      orderBy: { createdAt: "asc" },
      select: { createdAt: true, charCount: true },
    }),
    db.apiKey.aggregate({ where: { userId: user.id }, _sum: { requestCount: true } }),
    db.customVoice.count({ where: { userId: user.id, status: "READY" } }),
  ])

  return NextResponse.json({
    plan: user.plan as string,
    charsUsed: monthUsage?.chars ?? 0,
    charsLimit: user.charsLimit,
    stripeSubscriptionId: user.stripeSubscriptionId,
    stripeCurrentPeriodEnd: user.stripeCurrentPeriodEnd,
    apiRequests: apiKeyStats._sum.requestCount ?? 0,
    voicesCloned,
    recentGenerations,
    chartGenerations,
  }, {
    headers: { "Cache-Control": "private, max-age=60, stale-while-revalidate=120" },
  })
}
