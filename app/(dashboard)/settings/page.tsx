"use client"

import { useState, useEffect, Suspense } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { useUser } from "@clerk/nextjs"
import { toast } from "sonner"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Check, AlertTriangle, CreditCard, ExternalLink, Loader2 } from "lucide-react"
import { Skeleton } from "@/components/ui/skeleton"
import { useUsage } from "@/lib/hooks"

const PLAN_FEATURES: Record<string, string[]> = {
  FREE: ["10,000 characters/month", "20 built-in voices", "3 languages", "Basic API access"],
  PRO: ["1,000,000 characters/month", "200+ built-in voices", "50+ languages", "Voice cloning (5 voices)", "Priority inference", "Full API access"],
  ENTERPRISE: ["Unlimited characters", "All voices & languages", "Unlimited voice cloning", "Custom models", "Dedicated cluster", "24/7 support"],
}

const hasClerk = !!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;

function SettingsContent() {
  const { user, isLoaded: clerkLoaded } = useUser()
  const isLoaded = hasClerk ? clerkLoaded : true;
  const searchParams = useSearchParams()
  const [saving, setSaving] = useState(false)
  const [deleteText, setDeleteText] = useState("")
  const [notifications, setNotifications] = useState({ completion: true, limit: true, updates: false, weekly: false })
  const [firstName, setFirstName] = useState("")
  const [lastName, setLastName] = useState("")
  const [loadingPortal, setLoadingPortal] = useState(false)
  const { data: usage } = useUsage()

  useEffect(() => {
    if (user) {
      setFirstName(user.firstName ?? "")
      setLastName(user.lastName ?? "")
    } else if (!hasClerk) {
      setFirstName("Local")
      setLastName("Developer")
    }
  }, [user])

  const billing = usage ? {
    plan: usage.plan ?? "FREE" as const,
    charsLimit: usage.charsLimit ?? 10000,
    charsUsed: usage.charsUsed ?? 0,
    stripeSubscriptionId: usage.stripeSubscriptionId ?? null,
    stripeCurrentPeriodEnd: usage.stripeCurrentPeriodEnd ?? null,
  } : null

  const displayName = hasClerk && user ? `${user.firstName} ${user.lastName}` : `${firstName} ${lastName}`;
  const displayEmail = hasClerk && user ? user.emailAddresses[0]?.emailAddress : "local@resonix.dev";
  const initials = hasClerk && user?.firstName
    ? (user.firstName[0] + (user.lastName?.[0] ?? "")).toUpperCase()
    : "LD";

  // Show success toast on return from Stripe
  useEffect(() => {
    if (searchParams.get("billing") === "success") {
      toast.success("Subscription activated! Your plan has been upgraded.")
    }
  }, [searchParams])

  const saveProfile = async () => {
    setSaving(true)
    try {
      if (hasClerk && user) {
        await user.update({ firstName, lastName })
      } else {
        await new Promise((resolve) => setTimeout(resolve, 500))
      }
      toast.success("Profile saved")
    } catch {
      toast.error("Failed to save profile. Please try again.")
    } finally {
      setSaving(false)
    }
  }

  const openBillingPortal = async () => {
    setLoadingPortal(true)
    try {
      const res = await fetch("/api/stripe/portal", { method: "POST" })
      const data = await res.json()
      if (data.url) {
        window.location.href = data.url
      } else {
        toast.error(data.error || "Could not open billing portal")
      }
    } catch {
      toast.error("Failed to open billing portal")
    } finally {
      setLoadingPortal(false)
    }
  }

  const planName = billing?.plan ?? "FREE"
  const features = PLAN_FEATURES[planName] ?? PLAN_FEATURES.FREE
  const periodEnd = billing?.stripeCurrentPeriodEnd
    ? new Date(billing.stripeCurrentPeriodEnd).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })
    : null

  if (!isLoaded || !usage) {
    return (
      <div className="space-y-6 max-w-2xl">
        <div>
          <Skeleton className="h-8 w-40 mb-2" />
          <Skeleton className="h-4 w-64" />
        </div>
        <Skeleton className="h-10 w-80" />
        <div className="glass rounded-2xl p-6 space-y-5">
          <div className="flex items-center gap-4">
            <Skeleton className="h-16 w-16 rounded-full" />
            <div className="space-y-2">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-3 w-48" />
            </div>
          </div>
          <Skeleton className="h-px w-full" />
          <div className="grid grid-cols-2 gap-4">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-32" />
        </div>
      </div>
    )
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
                <p className="font-medium text-sm">{displayName}</p>
                <p className="text-xs text-muted-foreground">{displayEmail}</p>
                <Badge variant="secondary" className="mt-1 text-xs">{planName} Plan</Badge>
              </div>
            </div>
            <Separator />
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>First Name</Label>
                <Input value={firstName} onChange={(e) => setFirstName(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label>Last Name</Label>
                <Input value={lastName} onChange={(e) => setLastName(e.target.value)} />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Email</Label>
              <Input value={displayEmail} disabled className="opacity-60" />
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

        <TabsContent value="billing" className="mt-6 space-y-4">
          <div className="glass rounded-2xl p-6 space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold">Current Plan</h3>
                <p className="text-sm text-muted-foreground">
                  {planName} · {billing?.charsLimit ? billing.charsLimit.toLocaleString() : "10,000"} chars/month
                </p>
                {periodEnd && (
                  <p className="text-xs text-muted-foreground mt-1">
                    Next billing date: {periodEnd}
                  </p>
                )}
              </div>
              <Badge variant={planName === "FREE" ? "secondary" : "default"}>{planName}</Badge>
            </div>
            <Separator />
            <ul className="space-y-2">
              {features.map((f) => (
                <li key={f} className="flex items-center gap-2 text-sm">
                  <Check className="h-4 w-4 text-primary" />{f}
                </li>
              ))}
            </ul>

            {planName === "FREE" ? (
              <Link href="/pricing" className="block">
                <Button className="w-full glow-primary-sm" size="lg">Upgrade to Pro &mdash; $19/month</Button>
              </Link>
            ) : (
              <Button onClick={openBillingPortal} disabled={loadingPortal} variant="outline" className="w-full" size="lg">
                {loadingPortal ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <CreditCard className="h-4 w-4 mr-2" />}
                Manage Subscription
                <ExternalLink className="h-3.5 w-3.5 ml-2 opacity-50" />
              </Button>
            )}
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
            <Button variant="destructive" disabled={deleteText !== "DELETE"} onClick={() => toast.error("Please contact support@resonix.ai to delete your account.")}>
              Delete My Account
            </Button>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}

export default function SettingsPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-6 max-w-2xl">
          <div>
            <Skeleton className="h-8 w-40 mb-2" />
            <Skeleton className="h-4 w-64" />
          </div>
          <Skeleton className="h-10 w-80" />
          <div className="glass rounded-2xl p-6 space-y-5">
            <div className="flex items-center gap-4">
              <Skeleton className="h-16 w-16 rounded-full" />
              <div className="space-y-2">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-3 w-48" />
              </div>
            </div>
            <Skeleton className="h-px w-full" />
            <div className="grid grid-cols-2 gap-4">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-32" />
          </div>
        </div>
      }
    >
      <SettingsContent />
    </Suspense>
  )
}
