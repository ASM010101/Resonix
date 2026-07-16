"use client"

import { usePathname } from "next/navigation"
import { useClerk, useUser } from "@clerk/nextjs"
import { Bell, ChevronRight, Circle } from "lucide-react"
import { ThemeToggle } from "@/components/theme-toggle"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"
import { useHealth } from "@/lib/hooks"
import Link from "next/link"

const BREADCRUMB_MAP: Record<string, string> = {
  "/studio": "Voice Studio",
  "/playground": "Playground",
  "/voices": "Voice Library",
  "/voice-lab": "Voice Lab",
  "/api-keys": "API Keys",
  "/usage": "Usage & Analytics",
  "/settings": "Settings",
  "/docs": "API Reference",
}

function ModelStatus() {
  const { data, isLoading } = useHealth()
  const online = data?.modelServer === "online"

  return (
    <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-muted/50 border border-border">
      <Circle
        className={cn(
          "h-2 w-2 fill-current",
          isLoading ? "text-muted-foreground" : online ? "text-emerald-400" : "text-red-400"
        )}
        style={online ? { filter: "drop-shadow(0 0 4px rgba(52,211,153,0.8))" } : {}}
      />
      <span className="text-xs text-muted-foreground hidden sm:block">
        {isLoading ? "Checking..." : online ? "Model online" : "Model offline"}
      </span>
    </div>
  )
}

export function DashboardHeader() {
  const pathname = usePathname()
  const hasClerk = !!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;
  const { user } = useUser()
  const { signOut } = useClerk()
  const label = BREADCRUMB_MAP[pathname] ?? "Dashboard"

  const displayName = hasClerk && user ? `${user.firstName} ${user.lastName}` : "Local Developer";
  const displayEmail = hasClerk && user ? user.emailAddresses[0]?.emailAddress : "local@resonix.dev";
  const initials = hasClerk && user?.firstName
    ? (user.firstName[0] + (user.lastName?.[0] ?? "")).toUpperCase()
    : "LD";

  return (
    <header className="h-16 flex items-center justify-between px-6 border-b border-border bg-card/80 backdrop-blur shrink-0">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-sm">
        <span className="text-muted-foreground">Resonix</span>
        <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
        <span className="text-foreground font-medium">{label}</span>
      </nav>

      {/* Right actions */}
      <div className="flex items-center gap-2">
        <ModelStatus />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button aria-label="Notifications" className="relative h-9 w-9 flex items-center justify-center rounded-xl border border-border bg-surface hover:bg-surface-raised transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
              <Bell className="h-4 w-4 text-muted-foreground" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-72">
            <DropdownMenuLabel>Notifications</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <div className="py-6 text-center">
              <Bell className="h-8 w-8 text-muted-foreground/40 mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">No notifications yet</p>
            </div>
          </DropdownMenuContent>
        </DropdownMenu>
        <ThemeToggle />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="rounded-xl overflow-hidden hover:ring-2 hover:ring-primary/30 transition-all focus-visible:outline-none">
              <Avatar className="h-9 w-9">
                <AvatarImage src={user?.imageUrl} />
                <AvatarFallback className="bg-gradient-to-br from-primary to-secondary text-white text-sm font-bold">
                  {initials}
                </AvatarFallback>
              </Avatar>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-52">
            <DropdownMenuLabel className="font-normal">
              <p className="text-sm font-medium">{displayName}</p>
              <p className="text-xs text-muted-foreground truncate">{displayEmail}</p>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild><Link href="/settings">Settings</Link></DropdownMenuItem>
            <DropdownMenuItem asChild><Link href="/api-keys">API Keys</Link></DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              className="text-destructive focus:text-destructive"
              onClick={() => {
                if (hasClerk) {
                  signOut({ redirectUrl: "/" });
                } else {
                  window.location.href = "/";
                }
              }}
            >
              Sign Out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
