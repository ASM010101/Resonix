"use client"

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"
import { TrendingUp, Zap, Users, Clock, FileAudio } from "lucide-react"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { formatNumber, formatDuration, truncate } from "@/lib/utils"
import { useUsage } from "@/lib/hooks"

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return "just now"
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  const days = Math.floor(hrs / 24)
  return `${days}d ago`
}

function groupByDay(generations: { createdAt: string; charCount: number }[]): { day: string; chars: number }[] {
  const map: Record<string, number> = {}
  for (let i = 29; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400000)
    const key = d.toLocaleDateString("en-US", { month: "short", day: "numeric" })
    map[key] = 0
  }
  for (const g of generations) {
    const key = new Date(g.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })
    if (key in map) map[key] += g.charCount
  }
  return Object.entries(map).map(([day, chars]) => ({ day, chars }))
}

export function UsageContent() {
  const { data, isLoading: loading } = useUsage()

  const charsUsed = data?.charsUsed ?? 0
  const charsLimit = data?.charsLimit ?? 10000
  const apiRequests = data?.apiRequests ?? 0
  const voicesCloned = data?.voicesCloned ?? 0
  const recentGenerations = data?.recentGenerations ?? []
  const chartGenerations = data?.chartGenerations ?? []

  const pct = charsLimit > 0 ? Math.round((charsUsed / charsLimit) * 100) : 0

  const avgDuration =
    recentGenerations.length > 0
      ? (recentGenerations.reduce((sum, g) => sum + g.durationSeconds, 0) / recentGenerations.length).toFixed(1) + "s"
      : "—"

  const chartData = groupByDay(chartGenerations)
  const last10 = recentGenerations.slice(0, 10)

  const stats = [
    { label: "Characters this month", value: loading ? null : formatNumber(charsUsed), icon: TrendingUp },
    { label: "API Requests", value: loading ? null : formatNumber(apiRequests), icon: Zap },
    { label: "Voices Cloned", value: loading ? null : formatNumber(voicesCloned), icon: Users },
    { label: "Avg Generation", value: loading ? null : avgDuration, icon: Clock },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display font-bold text-2xl">Usage & Analytics</h1>
        <p className="text-muted-foreground text-sm">Monitor your usage and API activity</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <div key={i} className="glass rounded-2xl p-5">
            <div className="flex items-center justify-between mb-3">
              <stat.icon className="h-5 w-5 text-primary" />
            </div>
            {loading ? (
              <Skeleton className="h-8 w-20 mb-1" />
            ) : (
              <p className="font-display font-bold text-2xl text-foreground">{stat.value}</p>
            )}
            <p className="text-xs text-muted-foreground mt-0.5">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Plan usage */}
      <div className="glass rounded-2xl p-6">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="font-semibold text-sm">Monthly Character Limit</h3>
            <p className="text-muted-foreground text-xs mt-0.5">Free Plan · Resets on the 1st</p>
          </div>
          {loading ? (
            <Skeleton className="h-5 w-32" />
          ) : (
            <span className="text-sm font-mono font-semibold">
              {charsUsed.toLocaleString()} / {charsLimit.toLocaleString()}
            </span>
          )}
        </div>
        {loading ? (
          <Skeleton className="h-2 w-full mb-2" />
        ) : (
          <>
            <Progress value={pct} className="h-2 mb-2" />
            <p className="text-xs text-muted-foreground">
              {pct}% used · {(charsLimit - charsUsed).toLocaleString()} chars remaining
            </p>
            {pct > 80 && (
              <div className="mt-3 p-3 rounded-xl bg-amber-500/10 border border-amber-500/20">
                <p className="text-xs text-amber-400">
                  Running low on characters.{" "}
                  <a href="/pricing" className="underline font-medium">
                    Upgrade to Pro
                  </a>{" "}
                  for 100x more.
                </p>
              </div>
            )}
          </>
        )}
      </div>

      {/* Chart */}
      <div className="glass rounded-2xl p-6">
        <h3 className="font-semibold text-sm mb-6">Daily Character Usage (Last 30 Days)</h3>
        {loading ? (
          <Skeleton className="h-[200px] w-full" />
        ) : (
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={chartData} margin={{ top: 0, right: 0, bottom: 0, left: -20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
              <XAxis
                dataKey="day"
                tick={{ fontSize: 10, fill: "var(--muted-foreground)" }}
                tickLine={false}
                axisLine={false}
                interval={6}
              />
              <YAxis
                tick={{ fontSize: 10, fill: "var(--muted-foreground)" }}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip
                contentStyle={{
                  background: "var(--card)",
                  border: "1px solid var(--border)",
                  borderRadius: 12,
                  fontSize: 12,
                  color: "var(--foreground)",
                }}
                cursor={{ fill: "rgba(139,92,246,0.08)" }}
              />
              <Bar dataKey="chars" fill="var(--primary)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Recent generations table */}
      <div className="glass rounded-2xl p-6">
        <h3 className="font-semibold text-sm mb-4">Recent Generations</h3>
        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-10 w-full" />
            ))}
          </div>
        ) : last10.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <FileAudio className="h-10 w-10 text-muted-foreground/40 mb-3" />
            <p className="text-sm text-muted-foreground">No generations yet</p>
            <p className="text-xs text-muted-foreground/60 mt-1">Your recent voice generations will appear here</p>
          </div>
        ) : (
          <div className="overflow-x-auto min-w-0">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-xs text-muted-foreground border-b border-border">
                  <th className="text-left pb-2 pr-4 font-medium">Text</th>
                  <th className="text-left pb-2 pr-4 font-medium">Voice</th>
                  <th className="text-left pb-2 pr-4 font-medium">Duration</th>
                  <th className="text-left pb-2 pr-4 font-medium">Status</th>
                  <th className="text-left pb-2 font-medium">Time</th>
                </tr>
              </thead>
              <tbody>
                {last10.map((g) => (
                  <tr key={g.id} className="border-b border-border/50 last:border-0">
                    <td className="py-2.5 pr-4 text-foreground">{truncate(g.text, 60)}</td>
                    <td className="py-2.5 pr-4 text-muted-foreground font-mono text-xs">{g.voiceId}</td>
                    <td className="py-2.5 pr-4 text-muted-foreground">
                      {g.durationSeconds > 0 ? formatDuration(g.durationSeconds) : "—"}
                    </td>
                    <td className="py-2.5 pr-4">
                      <Badge
                        variant={
                          g.status === "completed"
                            ? "success"
                            : g.status === "failed"
                            ? "destructive"
                            : "secondary"
                        }
                        className="text-xs py-0 px-1.5"
                      >
                        {g.status}
                      </Badge>
                    </td>
                    <td className="py-2.5 text-muted-foreground text-xs">{timeAgo(g.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
