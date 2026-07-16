$base = "C:\Users\amash\OneDrive\Desktop\Voxentra AI"

# Voices page
$voices = @'
"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { Play, Plus, Search, Globe, Users } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { cn } from "@/lib/utils"

const BUILTIN_VOICES = [
  { id: "af_heart", name: "Aria", lang: "English (US)", gender: "Female", tags: ["warm", "professional"], color: "from-violet-500 to-purple-600" },
  { id: "af_nova", name: "Nova", lang: "English (US)", gender: "Female", tags: ["bright", "energetic"], color: "from-cyan-500 to-sky-600" },
  { id: "am_atlas", name: "Atlas", lang: "English (US)", gender: "Male", tags: ["deep", "authoritative"], color: "from-indigo-500 to-blue-600" },
  { id: "af_luna", name: "Luna", lang: "English (US)", gender: "Female", tags: ["calm", "soothing"], color: "from-emerald-500 to-teal-600" },
  { id: "am_echo", name: "Echo", lang: "English (US)", gender: "Male", tags: ["clear", "neutral"], color: "from-slate-500 to-gray-600" },
  { id: "af_river", name: "River", lang: "English (US)", gender: "Non-binary", tags: ["gentle", "natural"], color: "from-green-500 to-emerald-600" },
  { id: "am_sage", name: "Sage", lang: "English (US)", gender: "Male", tags: ["wise", "measured"], color: "from-orange-500 to-amber-600" },
  { id: "af_ember", name: "Ember", lang: "English (US)", gender: "Female", tags: ["passionate", "dramatic"], color: "from-rose-500 to-pink-600" },
  { id: "bf_alice", name: "Alice", lang: "English (UK)", gender: "Female", tags: ["british", "refined"], color: "from-violet-400 to-purple-500" },
  { id: "bm_daniel", name: "Daniel", lang: "English (UK)", gender: "Male", tags: ["british", "formal"], color: "from-blue-500 to-indigo-600" },
  { id: "es_lucia", name: "Lucia", lang: "Spanish", gender: "Female", tags: ["warm", "native"], color: "from-amber-500 to-orange-600" },
  { id: "fr_claire", name: "Claire", lang: "French", gender: "Female", tags: ["elegant", "clear"], color: "from-pink-500 to-rose-600" },
]

export default function VoicesPage() {
  const [search, setSearch] = useState("")

  const filtered = BUILTIN_VOICES.filter((v) =>
    v.name.toLowerCase().includes(search.toLowerCase()) ||
    v.lang.toLowerCase().includes(search.toLowerCase()) ||
    v.tags.some((t) => t.includes(search.toLowerCase()))
  )

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display font-bold text-2xl">Voice Library</h1>
          <p className="text-muted-foreground text-sm">Browse and manage your voices</p>
        </div>
        <Button className="gap-2"><Plus className="h-4 w-4" />Clone a Voice</Button>
      </div>

      <Tabs defaultValue="builtin">
        <TabsList>
          <TabsTrigger value="builtin">Built-in Voices</TabsTrigger>
          <TabsTrigger value="my">My Voices</TabsTrigger>
          <TabsTrigger value="community">Community</TabsTrigger>
        </TabsList>

        <TabsContent value="builtin" className="mt-6 space-y-4">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search voices..."
              className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-border bg-muted/30 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/40" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filtered.map((v, i) => (
              <motion.div key={v.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
                className="glass rounded-2xl p-5 hover:border-primary/30 transition-all group">
                <div className="flex items-start justify-between mb-4">
                  <div className={cn("w-12 h-12 rounded-2xl bg-gradient-to-br flex items-center justify-center text-white text-xl font-bold", v.color)}>
                    {v.name[0]}
                  </div>
                  <button className="opacity-0 group-hover:opacity-100 transition-opacity w-8 h-8 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center text-primary">
                    <Play className="h-3.5 w-3.5 fill-current ml-0.5" />
                  </button>
                </div>
                <h3 className="font-semibold text-foreground mb-0.5">{v.name}</h3>
                <div className="flex items-center gap-1.5 mb-3">
                  <Globe className="h-3 w-3 text-muted-foreground" />
                  <span className="text-xs text-muted-foreground">{v.lang}</span>
                  <span className="text-muted-foreground">·</span>
                  <Users className="h-3 w-3 text-muted-foreground" />
                  <span className="text-xs text-muted-foreground">{v.gender}</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {v.tags.map((tag) => (<Badge key={tag} variant="secondary" className="text-xs py-0 px-2">{tag}</Badge>))}
                </div>
              </motion.div>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="my" className="mt-6">
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mb-4">
              <Users className="h-7 w-7 text-muted-foreground" />
            </div>
            <h3 className="font-display font-semibold text-lg mb-2">No custom voices yet</h3>
            <p className="text-muted-foreground text-sm mb-6 max-w-sm">Clone any voice from a 10-second sample and use it across all your generations.</p>
            <Button className="gap-2"><Plus className="h-4 w-4" />Clone Your First Voice</Button>
          </div>
        </TabsContent>

        <TabsContent value="community" className="mt-6">
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <Badge variant="secondary" className="mb-4">Coming Soon</Badge>
            <h3 className="font-display font-semibold text-lg mb-2">Community Voices</h3>
            <p className="text-muted-foreground text-sm max-w-sm">Browse and use voices shared by the Voxentra community. Coming in the next release.</p>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
'@
Set-Content -Path "$base\app\(dashboard)\voices\page.tsx" -Value $voices -Encoding UTF8
Write-Host "voices done"

# Voice Lab page
$voiceLab = @'
import { Badge } from "@/components/ui/badge"
import { FlaskConical } from "lucide-react"

export default function VoiceLabPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
      <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-primary/20 to-secondary/10 border border-primary/20 flex items-center justify-center mb-6">
        <FlaskConical className="h-9 w-9 text-primary" />
      </div>
      <Badge variant="secondary" className="mb-4">Coming Soon</Badge>
      <h1 className="font-display font-bold text-3xl mb-3">Voice Laboratory</h1>
      <p className="text-muted-foreground text-lg max-w-md">
        Upload your own recordings, fine-tune voice models, and create ultra-realistic custom voices with your own dataset.
      </p>
    </div>
  )
}
'@
Set-Content -Path "$base\app\(dashboard)\voice-lab\page.tsx" -Value $voiceLab -Encoding UTF8
Write-Host "voice-lab done"

# API Keys page
$apiKeys = @'
"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Key, Plus, Copy, Trash2, Eye, EyeOff, Check } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"

interface ApiKey { id: string; name: string; key: string; createdAt: string; lastUsedAt: string | null; requestCount: number; isActive: boolean }

function maskKey(key: string) {
  const parts = key.split("_")
  if (parts.length < 2) return key
  return `${parts[0]}_${"*".repeat(20)}${parts[1].slice(-4)}`
}

export default function ApiKeysPage() {
  const [keys, setKeys] = useState<ApiKey[]>([])
  const [loading, setLoading] = useState(true)
  const [createOpen, setCreateOpen] = useState(false)
  const [newKeyName, setNewKeyName] = useState("")
  const [creating, setCreating] = useState(false)
  const [createdKey, setCreatedKey] = useState<string | null>(null)
  const [copiedId, setCopiedId] = useState<string | null>(null)

  useEffect(() => {
    fetch("/api/api-keys").then((r) => r.json()).then((d) => { setKeys(d.keys || []); setLoading(false) }).catch(() => setLoading(false))
  }, [])

  const createKey = async () => {
    if (!newKeyName.trim()) { toast.error("Enter a name for this key"); return }
    setCreating(true)
    try {
      const res = await fetch("/api/api-keys", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: newKeyName }) })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      setCreatedKey(data.key)
      setKeys((prev) => [data.apiKey, ...prev])
      setNewKeyName("")
    } catch (err) { toast.error(err instanceof Error ? err.message : "Failed to create key") }
    finally { setCreating(false) }
  }

  const deleteKey = async (id: string) => {
    if (!confirm("Delete this API key? This cannot be undone.")) return
    try {
      await fetch(`/api/api-keys/${id}`, { method: "DELETE" })
      setKeys((prev) => prev.filter((k) => k.id !== id))
      toast.success("Key deleted")
    } catch { toast.error("Failed to delete key") }
  }

  const copyKey = (text: string, id: string) => {
    navigator.clipboard.writeText(text)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
    toast.success("Copied to clipboard")
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display font-bold text-2xl">API Keys</h1>
          <p className="text-muted-foreground text-sm">Manage keys for API access</p>
        </div>
        <Button className="gap-2" onClick={() => { setCreateOpen(true); setCreatedKey(null) }}>
          <Plus className="h-4 w-4" />Create New Key
        </Button>
      </div>

      {loading ? (
        <div className="space-y-3">{[1,2,3].map((i) => <div key={i} className="glass rounded-xl h-16 shimmer" />)}</div>
      ) : keys.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mb-4"><Key className="h-7 w-7 text-muted-foreground" /></div>
          <h3 className="font-display font-semibold text-lg mb-2">No API keys yet</h3>
          <p className="text-muted-foreground text-sm mb-6">Create your first key to start using the Voxentra API.</p>
          <Button onClick={() => setCreateOpen(true)} className="gap-2"><Plus className="h-4 w-4" />Create API Key</Button>
        </div>
      ) : (
        <div className="space-y-3">
          {keys.map((key, i) => (
            <motion.div key={key.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              className="glass rounded-xl px-5 py-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
                  <Key className="h-4 w-4 text-primary" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="font-medium text-sm">{key.name}</span>
                    <Badge variant={key.isActive ? "success" : "secondary"} className="text-xs py-0 px-1.5">{key.isActive ? "Active" : "Disabled"}</Badge>
                  </div>
                  <span className="text-xs font-mono text-muted-foreground">{maskKey(key.key)}</span>
                </div>
              </div>
              <div className="flex items-center gap-4 shrink-0">
                <div className="text-right hidden sm:block">
                  <p className="text-xs text-muted-foreground">{key.requestCount.toLocaleString()} requests</p>
                  <p className="text-xs text-muted-foreground">{key.lastUsedAt ? `Last used ${new Date(key.lastUsedAt).toLocaleDateString()}` : "Never used"}</p>
                </div>
                <button onClick={() => copyKey(key.key, key.id)} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors">
                  {copiedId === key.id ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
                </button>
                <button onClick={() => deleteKey(key.id)} className="p-1.5 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      <Dialog open={createOpen} onOpenChange={(o) => { setCreateOpen(o); if (!o) setCreatedKey(null) }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create API Key</DialogTitle>
            <DialogDescription>Give your key a name to identify it later.</DialogDescription>
          </DialogHeader>
          {!createdKey ? (
            <div className="space-y-4 mt-2">
              <div className="space-y-1.5">
                <Label>Key Name</Label>
                <Input placeholder="My App, Production, etc." value={newKeyName} onChange={(e) => setNewKeyName(e.target.value)} />
              </div>
              <Button className="w-full" loading={creating} onClick={createKey}>Create Key</Button>
            </div>
          ) : (
            <div className="space-y-4 mt-2">
              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                <p className="text-xs text-emerald-400 font-medium mb-2">Store this key securely — it won't be shown again.</p>
                <div className="flex items-center gap-2">
                  <code className="flex-1 text-xs font-mono text-foreground break-all">{createdKey}</code>
                  <button onClick={() => copyKey(createdKey, "new")} className="p-1 text-muted-foreground hover:text-foreground shrink-0">
                    {copiedId === "new" ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                  </button>
                </div>
              </div>
              <Button variant="outline" className="w-full" onClick={() => setCreateOpen(false)}>Done</Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
'@
Set-Content -Path "$base\app\(dashboard)\api-keys\page.tsx" -Value $apiKeys -Encoding UTF8
Write-Host "api-keys done"

# Usage page
$usage = @'
"use client"

import { useEffect, useState } from "react"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"
import { TrendingUp, Zap, Users, Clock } from "lucide-react"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { formatNumber } from "@/lib/utils"

const MOCK_DATA = Array.from({ length: 30 }, (_, i) => ({
  day: new Date(Date.now() - (29 - i) * 86400000).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
  chars: Math.floor(Math.random() * 800) + 100,
}))

const STATS = [
  { label: "Characters this month", value: "2,847", icon: TrendingUp, change: "+12%" },
  { label: "API Requests", value: "143", icon: Zap, change: "+8%" },
  { label: "Voices Cloned", value: "0", icon: Users, change: "" },
  { label: "Avg Generation", value: "1.2s", icon: Clock, change: "-5%" },
]

export default function UsagePage() {
  const [usedChars] = useState(2847)
  const limitChars = 10000
  const pct = Math.round((usedChars / limitChars) * 100)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display font-bold text-2xl">Usage & Analytics</h1>
        <p className="text-muted-foreground text-sm">Monitor your usage and API activity</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {STATS.map((stat, i) => (
          <div key={i} className="glass rounded-2xl p-5">
            <div className="flex items-center justify-between mb-3">
              <stat.icon className="h-5 w-5 text-primary" />
              {stat.change && (
                <Badge variant={stat.change.startsWith("+") ? "success" : "secondary"} className="text-xs py-0 px-1.5">
                  {stat.change}
                </Badge>
              )}
            </div>
            <p className="font-display font-bold text-2xl text-foreground">{stat.value}</p>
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
          <span className="text-sm font-mono font-semibold">{usedChars.toLocaleString()} / {limitChars.toLocaleString()}</span>
        </div>
        <Progress value={pct} className="h-2 mb-2" />
        <p className="text-xs text-muted-foreground">{pct}% used · {(limitChars - usedChars).toLocaleString()} chars remaining</p>
        {pct > 80 && (
          <div className="mt-3 p-3 rounded-xl bg-amber-500/10 border border-amber-500/20">
            <p className="text-xs text-amber-400">Running low on characters. <a href="/pricing" className="underline font-medium">Upgrade to Pro</a> for 100x more.</p>
          </div>
        )}
      </div>

      {/* Chart */}
      <div className="glass rounded-2xl p-6">
        <h3 className="font-semibold text-sm mb-6">Daily Character Usage (Last 30 Days)</h3>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={MOCK_DATA} margin={{ top: 0, right: 0, bottom: 0, left: -20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
            <XAxis dataKey="day" tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} tickLine={false} axisLine={false} interval={6} />
            <YAxis tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} tickLine={false} axisLine={false} />
            <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 12, fontSize: 12, color: "var(--foreground)" }} cursor={{ fill: "rgba(139,92,246,0.08)" }} />
            <Bar dataKey="chars" fill="var(--primary)" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
'@
Set-Content -Path "$base\app\(dashboard)\usage\page.tsx" -Value $usage -Encoding UTF8
Write-Host "usage done"

# Settings page
$settings = @'
"use client"

import { useState } from "react"
import { useUser, useClerk } from "@clerk/nextjs"
import { toast } from "sonner"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Check, AlertTriangle } from "lucide-react"

export default function SettingsPage() {
  const { user, isLoaded } = useUser()
  const { signOut } = useClerk()
  const [saving, setSaving] = useState(false)
  const [deleteText, setDeleteText] = useState("")
  const [notifications, setNotifications] = useState({ completion: true, limit: true, updates: false, weekly: false })

  const initials = user?.firstName
    ? (user.firstName[0] + (user.lastName?.[0] ?? "")).toUpperCase()
    : "?"

  const saveProfile = async () => {
    setSaving(true)
    await new Promise((r) => setTimeout(r, 800))
    setSaving(false)
    toast.success("Profile saved")
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="font-display font-bold text-2xl">Settings</h1>
        <p className="text-muted-foreground text-sm">Manage your account and preferences</p>
      </div>

      <Tabs defaultValue="profile">
        <TabsList>
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
          <TabsTrigger value="billing">Billing</TabsTrigger>
          <TabsTrigger value="danger">Danger Zone</TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="mt-6 space-y-6">
          <div className="glass rounded-2xl p-6 space-y-5">
            <div className="flex items-center gap-4">
              <Avatar className="h-16 w-16">
                <AvatarImage src={user?.imageUrl} />
                <AvatarFallback className="bg-gradient-to-br from-primary to-secondary text-white text-xl font-bold">{initials}</AvatarFallback>
              </Avatar>
              <div>
                <p className="font-medium text-sm">{user?.firstName} {user?.lastName}</p>
                <p className="text-xs text-muted-foreground">{user?.emailAddresses[0]?.emailAddress}</p>
                <Badge variant="secondary" className="mt-1 text-xs">Free Plan</Badge>
              </div>
            </div>
            <Separator />
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>First Name</Label>
                <Input defaultValue={user?.firstName ?? ""} />
              </div>
              <div className="space-y-1.5">
                <Label>Last Name</Label>
                <Input defaultValue={user?.lastName ?? ""} />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Email</Label>
              <Input value={user?.emailAddresses[0]?.emailAddress ?? ""} disabled className="opacity-60" />
            </div>
            <Button loading={saving} onClick={saveProfile}>Save Changes</Button>
          </div>
        </TabsContent>

        <TabsContent value="notifications" className="mt-6">
          <div className="glass rounded-2xl p-6 space-y-5">
            {[
              { key: "completion" as const, label: "Generation complete", desc: "Email when your voice generation finishes" },
              { key: "limit" as const, label: "Usage limit warnings", desc: "Alerts when you reach 80% of your monthly limit" },
              { key: "updates" as const, label: "Product updates", desc: "New features, models, and improvements" },
              { key: "weekly" as const, label: "Weekly usage report", desc: "Summary of your usage every Monday" },
            ].map((item, i) => (
              <div key={item.key}>
                {i > 0 && <Separator className="mb-5" />}
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">{item.label}</p>
                    <p className="text-xs text-muted-foreground">{item.desc}</p>
                  </div>
                  <Switch checked={notifications[item.key]} onCheckedChange={(v) => setNotifications((n) => ({ ...n, [item.key]: v }))} />
                </div>
              </div>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="billing" className="mt-6">
          <div className="glass rounded-2xl p-6 space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold">Current Plan</h3>
                <p className="text-sm text-muted-foreground">Free · 10,000 chars/month</p>
              </div>
              <Badge variant="secondary">Free</Badge>
            </div>
            <Separator />
            <ul className="space-y-2">
              {["10,000 characters/month", "20 built-in voices", "3 languages", "Basic API access"].map((f) => (
                <li key={f} className="flex items-center gap-2 text-sm">
                  <Check className="h-4 w-4 text-primary" />{f}
                </li>
              ))}
            </ul>
            <Button className="w-full glow-primary-sm" size="lg">Upgrade to Pro — $19/month</Button>
          </div>
        </TabsContent>

        <TabsContent value="danger" className="mt-6">
          <div className="rounded-2xl p-6 border border-destructive/30 bg-destructive/5 space-y-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-destructive mt-0.5 shrink-0" />
              <div>
                <h3 className="font-semibold text-destructive">Delete Account</h3>
                <p className="text-sm text-muted-foreground mt-1">This action is permanent and irreversible. All your data, API keys, generated audio, and custom voices will be deleted forever.</p>
              </div>
            </div>
            <div className="space-y-2">
              <Label className="text-destructive/80 text-xs">Type <strong>DELETE</strong> to confirm</Label>
              <Input value={deleteText} onChange={(e) => setDeleteText(e.target.value)} placeholder="DELETE" className="border-destructive/30" />
            </div>
            <Button variant="destructive" disabled={deleteText !== "DELETE"} onClick={() => toast.error("Account deletion is not available in this demo.")}>
              Delete My Account
            </Button>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
'@
Set-Content -Path "$base\app\(dashboard)\settings\page.tsx" -Value $settings -Encoding UTF8
Write-Host "settings done"

Write-Host "All dashboard pages done"
