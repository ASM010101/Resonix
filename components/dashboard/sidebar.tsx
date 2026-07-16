"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useUser, useClerk } from "@clerk/nextjs"
import { motion, AnimatePresence } from "framer-motion"
import {
  Mic2, Users, FlaskConical, Key, BarChart3, Settings,
  ChevronLeft, ChevronRight, Sparkles, LogOut, Beaker, BookOpen, Crown
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { useUsage } from "@/lib/hooks"

const navItems: { label: string; href: string; icon: typeof Mic2; badge?: string }[] = [
  { label: "Studio", href: "/studio", icon: Mic2 },
  { label: "Playground", href: "/playground", icon: Beaker },
  { label: "Voices", href: "/voices", icon: Users },
  { label: "Voice Lab", href: "/voice-lab", icon: FlaskConical, badge: "Soon" },
  { label: "API Keys", href: "/api-keys", icon: Key },
  { label: "Usage", href: "/usage", icon: BarChart3 },
  { label: "Docs", href: "/docs", icon: BookOpen },
  { label: "Settings", href: "/settings", icon: Settings },
]

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false)
  const pathname = usePathname()
  const hasClerk = !!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;
  const { user } = useUser()
  const { signOut } = useClerk()
  const { data: usage } = useUsage()

  const plan = usage?.plan ?? "FREE"
  const charsLimit = usage?.charsLimit ?? 10000

  const displayName = hasClerk && user ? `${user.firstName} ${user.lastName}` : "Local Developer";
  const displayEmail = hasClerk && user ? user.emailAddresses[0]?.emailAddress : "local@resonix.dev";
  const initials = hasClerk && user?.firstName
    ? (user.firstName[0] + (user.lastName?.[0] ?? "")).toUpperCase()
    : "LD";

  return (
    <motion.aside
      animate={{ width: collapsed ? 68 : 240 }}
      transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
      className="relative flex flex-col h-full border-r border-border bg-card shrink-0"
    >
      {/* Inner clip — keeps animated labels from overflowing during collapse */}
      <div className="flex flex-col h-full overflow-hidden">
      {/* Logo */}
      <div className="flex items-center h-16 px-4 border-b border-border">
        <Link href="/studio" className="flex items-center gap-2.5 min-w-0">
          <div className="flex items-end gap-[3px] h-5 w-6 shrink-0">
            {[3, 5, 8, 5, 6, 4, 7].map((h, i) => (
              <div key={i} className="w-[3px] rounded-full bg-primary" style={{ height: h * 2.5 }} />
            ))}
          </div>
          <AnimatePresence>
            {!collapsed && (
              <motion.span
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -8 }}
                transition={{ duration: 0.2 }}
                className="font-display font-bold text-base whitespace-nowrap"
              >
                Reso<span className="gradient-text">nix</span>
              </motion.span>
            )}
          </AnimatePresence>
        </Link>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-2 py-3 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + "/")
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all group relative",
                isActive
                  ? "bg-primary/15 text-primary border border-primary/20"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted/60"
              )}
            >
              <item.icon className={cn("h-4.5 w-4.5 shrink-0", isActive && "text-primary")} style={{ width: 18, height: 18 }} />
              <AnimatePresence>
                {!collapsed && (
                  <motion.span
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex-1 whitespace-nowrap"
                  >
                    {item.label}
                  </motion.span>
                )}
              </AnimatePresence>
              {!collapsed && item.badge && (
                <Badge variant="secondary" className="text-xs py-0 px-1.5">{item.badge}</Badge>
              )}
            </Link>
          )
        })}
      </nav>

      {/* Plan banner */}
      {!collapsed && (
        <div className="mx-2 mb-3">
          <div className="rounded-xl p-3 bg-gradient-to-br from-primary/20 to-secondary/10 border border-primary/20">
            <div className="flex items-center gap-2 mb-2">
              {plan === "FREE" ? <Sparkles className="h-3.5 w-3.5 text-primary" /> : <Crown className="h-3.5 w-3.5 text-primary" />}
              <span className="text-xs font-semibold text-foreground">{plan} Plan</span>
            </div>
            <p className="text-xs text-muted-foreground mb-2">
              {charsLimit >= 999_999_999 ? "Unlimited" : `${(charsLimit / 1000).toFixed(0)}K chars/mo`}
            </p>
            {plan === "FREE" ? (
              <Link href="/pricing" className="block w-full text-center text-xs font-medium py-1.5 px-3 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors">
                Upgrade to Pro
              </Link>
            ) : (
              <Link href="/settings?tab=billing" className="block w-full text-center text-xs font-medium py-1.5 px-3 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 transition-colors">
                Manage Plan
              </Link>
            )}
          </div>
        </div>
      )}

      {/* User area */}
      <div className="border-t border-border p-3">
        <div className={cn("flex items-center gap-2.5", collapsed && "justify-center")}>
          <Avatar className="h-8 w-8 shrink-0">
            <AvatarImage src={user?.imageUrl} />
            <AvatarFallback className="bg-gradient-to-br from-primary to-secondary text-white text-xs font-bold">
              {initials}
            </AvatarFallback>
          </Avatar>
          <AnimatePresence>
            {!collapsed && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex-1 min-w-0"
              >
                <p className="text-xs font-medium text-foreground truncate">{displayName}</p>
                <p className="text-xs text-muted-foreground truncate">{displayEmail}</p>
              </motion.div>
            )}
          </AnimatePresence>
          {!collapsed && (
            <button
              onClick={() => {
                if (hasClerk) {
                  signOut({ redirectUrl: "/" })
                } else {
                  window.location.href = "/"
                }
              }}
              className="p-1.5 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              title="Sign out"
              aria-label="Sign out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      </div>{/* end inner overflow-hidden wrapper */}

      {/* Collapse toggle — outside the overflow-hidden div so it's never clipped */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        className="absolute top-1/2 -translate-y-1/2 -right-3 z-10 flex h-6 w-6 items-center justify-center rounded-full bg-card border border-border text-muted-foreground hover:text-foreground shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        {collapsed ? <ChevronRight className="h-3 w-3" /> : <ChevronLeft className="h-3 w-3" />}
      </button>
    </motion.aside>
  )
}
