"use client"

import { useState, useEffect, useRef } from "react"
import { Copy, Check, ChevronRight, Code2, Zap, Globe, Shield, AlertCircle, BookOpen, ExternalLink, Eye, EyeOff } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { useApiKeys } from "@/lib/hooks"

// ─── Types ────────────────────────────────────────────────────────────────────

type Lang = "curl" | "js" | "python"

interface NavItem {
  id: string
  label: string
  icon: React.ReactNode
}

// ─── Nav config ───────────────────────────────────────────────────────────────

const NAV_ITEMS: NavItem[] = [
  { id: "overview",       label: "Overview",          icon: <BookOpen className="h-3.5 w-3.5" /> },
  { id: "authentication", label: "Authentication",     icon: <Shield className="h-3.5 w-3.5" /> },
  { id: "generate",       label: "Generate Speech",    icon: <Zap className="h-3.5 w-3.5" /> },
  { id: "stream",         label: "Stream Speech",      icon: <Code2 className="h-3.5 w-3.5" /> },
  { id: "voices",         label: "List Voices",        icon: <Globe className="h-3.5 w-3.5" /> },
  { id: "languages",      label: "Language Codes",     icon: <Globe className="h-3.5 w-3.5" /> },
  { id: "errors",         label: "Error Reference",    icon: <AlertCircle className="h-3.5 w-3.5" /> },
  { id: "rate-limits",    label: "Rate Limits",        icon: <ChevronRight className="h-3.5 w-3.5" /> },
  { id: "quickstart",     label: "Quickstart",         icon: <ExternalLink className="h-3.5 w-3.5" /> },
]

// ─── CodeBlock ────────────────────────────────────────────────────────────────

function CodeBlock({
  id,
  code,
  lang = "bash",
  copiedId,
  setCopiedId,
}: {
  id: string
  code: string
  lang?: string
  copiedId: string | null
  setCopiedId: (id: string | null) => void
}) {
  const copy = () => {
    navigator.clipboard.writeText(code)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  return (
    <div className="relative rounded-xl bg-zinc-900 dark:bg-zinc-950 border border-zinc-700 overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2 border-b border-zinc-700 bg-zinc-900 dark:bg-zinc-950">
        <span className="text-xs text-zinc-400 font-mono">{lang}</span>
        <button
          onClick={copy}
          className="flex items-center gap-1.5 text-xs text-zinc-400 hover:text-zinc-100 transition-colors"
        >
          {copiedId === id ? (
            <><Check className="h-3.5 w-3.5 text-emerald-400" />Copied</>
          ) : (
            <><Copy className="h-3.5 w-3.5" />Copy</>
          )}
        </button>
      </div>
      <pre className="p-4 text-sm font-mono text-zinc-100 overflow-x-auto leading-relaxed">
        <code>{code}</code>
      </pre>
    </div>
  )
}

// ─── LangTabs ─────────────────────────────────────────────────────────────────

function LangTabs({ value, onChange }: { value: Lang; onChange: (l: Lang) => void }) {
  return (
    <div className="flex gap-1 mb-3">
      {(["curl", "js", "python"] as const).map((l) => (
        <button
          key={l}
          onClick={() => onChange(l)}
          className={cn(
            "px-3 py-1 rounded-lg text-xs font-mono transition-colors",
            value === l
              ? "bg-primary/15 text-primary border border-primary/20"
              : "text-muted-foreground hover:text-foreground border border-transparent"
          )}
        >
          {l === "js" ? "Node.js" : l}
        </button>
      ))}
    </div>
  )
}

// ─── Section ──────────────────────────────────────────────────────────────────

function Section({
  id,
  title,
  badge,
  children,
}: {
  id: string
  title: string
  badge?: string
  children: React.ReactNode
}) {
  return (
    <section id={id} className="scroll-mt-6 pb-12 border-b border-border last:border-0">
      <div className="flex items-center gap-3 mb-6">
        <h2 className="font-display font-bold text-xl">{title}</h2>
        {badge && <Badge variant="secondary" className="text-xs">{badge}</Badge>}
      </div>
      {children}
    </section>
  )
}

// ─── ParamTable ───────────────────────────────────────────────────────────────

function ParamTable({
  title,
  rows,
}: {
  title: string
  rows: { name: string; type: string; required?: boolean; description: string }[]
}) {
  return (
    <div className="mb-6">
      <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">{title}</h3>
      <div className="rounded-xl border border-border overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-muted/30 border-b border-border">
              <th className="text-left px-4 py-2.5 text-xs font-semibold text-muted-foreground">Parameter</th>
              <th className="text-left px-4 py-2.5 text-xs font-semibold text-muted-foreground">Type</th>
              <th className="text-left px-4 py-2.5 text-xs font-semibold text-muted-foreground">Required</th>
              <th className="text-left px-4 py-2.5 text-xs font-semibold text-muted-foreground">Description</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={i} className={cn("border-b border-border/50 last:border-0", i % 2 === 0 ? "" : "bg-muted/10")}>
                <td className="px-4 py-3 font-mono text-xs text-primary">{row.name}</td>
                <td className="px-4 py-3 font-mono text-xs text-secondary">{row.type}</td>
                <td className="px-4 py-3 text-xs">
                  {row.required ? (
                    <span className="text-emerald-400 font-medium">✓</span>
                  ) : (
                    <span className="text-muted-foreground">—</span>
                  )}
                </td>
                <td className="px-4 py-3 text-xs text-muted-foreground">{row.description}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

// ─── ResponseTable ────────────────────────────────────────────────────────────

function ResponseTable({
  rows,
}: {
  rows: { field: string; type: string; description: string }[]
}) {
  return (
    <div className="mb-6">
      <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">Response</h3>
      <div className="rounded-xl border border-border overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-muted/30 border-b border-border">
              <th className="text-left px-4 py-2.5 text-xs font-semibold text-muted-foreground">Field</th>
              <th className="text-left px-4 py-2.5 text-xs font-semibold text-muted-foreground">Type</th>
              <th className="text-left px-4 py-2.5 text-xs font-semibold text-muted-foreground">Description</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={i} className={cn("border-b border-border/50 last:border-0", i % 2 === 0 ? "" : "bg-muted/10")}>
                <td className="px-4 py-3 font-mono text-xs text-primary">{row.field}</td>
                <td className="px-4 py-3 font-mono text-xs text-secondary">{row.type}</td>
                <td className="px-4 py-3 text-xs text-muted-foreground">{row.description}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

// ─── GenericTable ─────────────────────────────────────────────────────────────

function GenericTable({
  headers,
  rows,
}: {
  headers: string[]
  rows: (string | React.ReactNode)[][]
}) {
  return (
    <div className="rounded-xl border border-border overflow-hidden">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-muted/30 border-b border-border">
            {headers.map((h, i) => (
              <th key={i} className="text-left px-4 py-2.5 text-xs font-semibold text-muted-foreground">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className={cn("border-b border-border/50 last:border-0", i % 2 === 0 ? "" : "bg-muted/10")}>
              {row.map((cell, j) => (
                <td key={j} className="px-4 py-3 text-xs text-muted-foreground">{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

// ─── MethodBadge ──────────────────────────────────────────────────────────────

function MethodBadge({ method }: { method: "GET" | "POST" | "DELETE" | "PUT" }) {
  const colors: Record<string, string> = {
    GET:    "bg-blue-500/15 text-blue-400 border-blue-500/25",
    POST:   "bg-emerald-500/15 text-emerald-400 border-emerald-500/25",
    DELETE: "bg-red-500/15 text-red-400 border-red-500/25",
    PUT:    "bg-amber-500/15 text-amber-400 border-amber-500/25",
  }
  return (
    <span className={cn("inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-bold font-mono border", colors[method])}>
      {method}
    </span>
  )
}

// ─── EndpointHeader ───────────────────────────────────────────────────────────

function EndpointHeader({ method, path }: { method: "GET" | "POST" | "DELETE" | "PUT"; path: string }) {
  return (
    <div className="flex items-center gap-3 mb-6 p-4 rounded-xl bg-muted/20 border border-border">
      <MethodBadge method={method} />
      <code className="text-sm font-mono text-foreground">{path}</code>
    </div>
  )
}

// ─── Main Content ────────────────────────────────────────────────────────────

export function DocsContent() {
  const [codeLang, setCodeLang] = useState<Lang>("curl")
  const { data: apiKeys } = useApiKeys()
  const apiKey = apiKeys?.[0]?.key ?? "YOUR_API_KEY"
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [activeSection, setActiveSection] = useState("overview")
  const [keyVisible, setKeyVisible] = useState(false)
  const contentRef = useRef<HTMLDivElement>(null)

  // Scroll-based active section tracking (content scrolls inside contentRef, not the viewport)
  useEffect(() => {
    const container = contentRef.current
    if (!container) return

    const handleScroll = () => {
      const sections = NAV_ITEMS.map((n) => document.getElementById(n.id)).filter(Boolean) as HTMLElement[]
      const containerTop = container.getBoundingClientRect().top
      const threshold = containerTop + container.clientHeight * 0.25 // 25% from top of container

      let active = sections[0]?.id ?? "overview"
      for (const section of sections) {
        if (section.getBoundingClientRect().top <= threshold) {
          active = section.id
        }
      }
      setActiveSection(active)
    }

    container.addEventListener("scroll", handleScroll, { passive: true })
    handleScroll() // set on mount
    return () => container.removeEventListener("scroll", handleScroll)
  }, [])

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" })
  }

  const copyText = (text: string, id: string) => {
    navigator.clipboard.writeText(text)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  // ── Code strings ────────────────────────────────────────────────────────────

  const authCode: Record<Lang, string> = {
    curl: `# Pass your API key as a Bearer token
curl -H "Authorization: Bearer ${"{apiKey}".replace("{apiKey}", apiKey)}" \\
  https://api.resonix.ai/api/tts/generate`,
    js: `const client = new ResonixClient({ apiKey: "${"{apiKey}".replace("{apiKey}", apiKey)}" })`,
    python: `client = Resonix(api_key="${"{apiKey}".replace("{apiKey}", apiKey)}")`,
  }

  const generateCode: Record<Lang, string> = {
    curl: `curl -X POST https://api.resonix.ai/api/v1/speech \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer ${"{apiKey}".replace("{apiKey}", apiKey)}" \\
  -d '{
    "text": "Hello from Resonix!",
    "voiceId": "af_heart",
    "speed": 1.0,
    "responseFormat": "wav"
  }'`,
    js: `const response = await fetch("https://api.resonix.ai/api/v1/speech", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "Authorization": \`Bearer ${"{apiKey}".replace("{apiKey}", apiKey)}\`
  },
  body: JSON.stringify({
    text: "Hello from Resonix!",
    voiceId: "af_heart",
    speed: 1.0,
    responseFormat: "wav"
  })
})
const { audio, duration_seconds } = await response.json()
// audio is base64-encoded — decode and play
const audioEl = new Audio(\`data:audio/wav;base64,\${audio}\`)
audioEl.play()`,
    python: `# Using the Resonix Python SDK
from resonix import ResonixClient

client = ResonixClient(api_key="${"{apiKey}".replace("{apiKey}", apiKey)}")
audio = client.generate(
    "Hello from Resonix!",
    voice="af_heart",
    speed=1.0,
    format="wav"
)
audio.save("output.wav")
print(f"Duration: {audio.duration_seconds}s")`,
  }

  const streamCode: Record<Lang, string> = {
    curl: `curl -X POST https://api.resonix.ai/api/tts/stream \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer ${"{apiKey}".replace("{apiKey}", apiKey)}" \\
  -d '{"text": "Hello!", "voiceId": "af_heart"}' \\
  --output audio.wav`,
    js: `const response = await fetch("https://api.resonix.ai/api/tts/stream", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "Authorization": \`Bearer ${"{apiKey}".replace("{apiKey}", apiKey)}\`
  },
  body: JSON.stringify({ text: "Hello!", voiceId: "af_heart" })
})

// Response is a raw audio/wav stream
const buffer = await response.arrayBuffer()
const blob = new Blob([buffer], { type: "audio/wav" })
const url = URL.createObjectURL(blob)
const audio = new Audio(url)
audio.play()`,
    python: `import requests

response = requests.post(
    "https://api.resonix.ai/api/tts/stream",
    headers={
        "Content-Type": "application/json",
        "Authorization": f"Bearer ${"{apiKey}".replace("{apiKey}", apiKey)}"
    },
    json={"text": "Hello!", "voice_id": "af_heart"},
    stream=True
)

with open("audio.wav", "wb") as f:
    for chunk in response.iter_content(chunk_size=8192):
        f.write(chunk)`,
  }

  const voicesCode: Record<Lang, string> = {
    curl: `curl https://api.resonix.ai/api/voices \\
  -H "Authorization: Bearer ${"{apiKey}".replace("{apiKey}", apiKey)}"`,
    js: `const response = await fetch("https://api.resonix.ai/api/voices", {
  headers: { "Authorization": \`Bearer ${"{apiKey}".replace("{apiKey}", apiKey)}\` }
})
const { voices } = await response.json()`,
    python: `import requests

response = requests.get(
    "https://api.resonix.ai/api/voices",
    headers={"Authorization": f"Bearer ${"{apiKey}".replace("{apiKey}", apiKey)}"}
)
voices = response.json()["voices"]`,
  }

  const quickstartCode: Record<Lang, string> = {
    curl: `# 1. List available voices
curl https://api.resonix.ai/api/voices \\
  -H "Authorization: Bearer ${"{apiKey}".replace("{apiKey}", apiKey)}"

# 2. Generate speech
curl -X POST https://api.resonix.ai/api/tts/generate \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer ${"{apiKey}".replace("{apiKey}", apiKey)}" \\
  -d '{"text": "Welcome to Resonix.", "voiceId": "af_heart"}' \\
  | jq -r '.audioBase64' \\
  | base64 --decode > output.wav

# 3. Play it
afplay output.wav   # macOS
# aplay output.wav  # Linux`,
    js: `import fs from "fs"

const API_KEY = "${"{apiKey}".replace("{apiKey}", apiKey)}"
const BASE = "https://api.resonix.ai"

async function main() {
  // 1. List voices
  const { voices } = await fetch(\`\${BASE}/api/voices\`, {
    headers: { Authorization: \`Bearer \${API_KEY}\` }
  }).then(r => r.json())
  console.log("Available voices:", voices.map(v => v.id))

  // 2. Generate speech
  const { audioBase64 } = await fetch(\`\${BASE}/api/tts/generate\`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: \`Bearer \${API_KEY}\` },
    body: JSON.stringify({ text: "Welcome to Resonix.", voiceId: voices[0].id })
  }).then(r => r.json())

  // 3. Save to file
  fs.writeFileSync("output.wav", Buffer.from(audioBase64, "base64"))
  console.log("Saved to output.wav")
}

main()`,
    python: `import requests, base64

API_KEY = "${"{apiKey}".replace("{apiKey}", apiKey)}"
BASE = "https://api.resonix.ai"

# 1. List voices
voices = requests.get(
    f"{BASE}/api/voices",
    headers={"Authorization": f"Bearer {API_KEY}"}
).json()["voices"]
print("Available voices:", [v["id"] for v in voices])

# 2. Generate speech
data = requests.post(
    f"{BASE}/api/tts/generate",
    headers={"Content-Type": "application/json", "Authorization": f"Bearer {API_KEY}"},
    json={"text": "Welcome to Resonix.", "voice_id": voices[0]["id"]}
).json()

# 3. Save to file
with open("output.wav", "wb") as f:
    f.write(base64.b64decode(data["audioBase64"]))
print("Saved to output.wav")`,
  }

  const maskedKey = apiKey === "YOUR_API_KEY"
    ? "YOUR_API_KEY"
    : `${apiKey.slice(0, 6)}${"•".repeat(24)}${apiKey.slice(-4)}`

  const BASE_URL = typeof window !== "undefined" ? window.location.origin : "https://api.resonix.ai"

  return (
    <div className="flex gap-0 -m-6 h-[calc(100vh-4rem)] overflow-hidden">

      {/* ── Left Sidebar ──────────────────────────────────────────────────────── */}
      <aside className="w-56 shrink-0 border-r border-border bg-background/50 backdrop-blur-sm flex flex-col overflow-y-auto">
        <div className="p-4 border-b border-border">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-primary/15 border border-primary/25 flex items-center justify-center">
              <Code2 className="h-3.5 w-3.5 text-primary" />
            </div>
            <span className="font-display font-bold text-sm">API Reference</span>
          </div>
          <div className="mt-2">
            <Badge variant="outline" className="text-[10px] px-1.5 py-0">v1</Badge>
          </div>
        </div>

        <nav className="p-2 flex-1">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              onClick={() => scrollTo(item.id)}
              className={cn(
                "w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs transition-all text-left",
                activeSection === item.id
                  ? "bg-primary/10 text-primary font-medium border border-primary/15"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
              )}
            >
              <span className={cn(activeSection === item.id ? "text-primary" : "text-muted-foreground/60")}>
                {item.icon}
              </span>
              {item.label}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-border">
          <a
            href="https://resonix.ai"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            <ExternalLink className="h-3 w-3" />
            resonix.ai
          </a>
        </div>
      </aside>

      {/* ── Main Content ─────────────────────────────────────────────────────── */}
      <div className="flex-1 overflow-y-auto" ref={contentRef}>

        {/* Page Header */}
        <div className="sticky top-0 z-10 border-b border-border bg-background/80 backdrop-blur-md px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h1 className="font-display font-bold text-lg">API Reference</h1>
            <Badge variant="secondary" className="text-xs">v1</Badge>
          </div>

          {/* API Key copy widget */}
          <div className="flex items-center gap-2 bg-zinc-900 dark:bg-zinc-950 border border-zinc-700 rounded-xl px-3 py-2">
            <Shield className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
            <code className="text-xs font-mono text-muted-foreground max-w-[200px] truncate">
              {keyVisible ? apiKey : maskedKey}
            </code>
            <button
              onClick={() => setKeyVisible((v) => !v)}
              className="text-muted-foreground hover:text-foreground transition-colors"
              title={keyVisible ? "Hide key" : "Reveal key"}
            >
              {keyVisible ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
            </button>
            <button
              onClick={() => copyText(apiKey, "header-key")}
              className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
            >
              {copiedId === "header-key" ? (
                <Check className="h-3 w-3 text-emerald-400" />
              ) : (
                <Copy className="h-3 w-3" />
              )}
            </button>
          </div>
        </div>

        {/* Sections */}
        <div className="max-w-3xl mx-auto px-8 py-8 space-y-0">

          {/* ── Overview ──────────────────────────────────────────────────────── */}
          <Section id="overview" title="Overview">
            <p className="text-muted-foreground text-sm leading-relaxed mb-6">
              The Resonix API gives you programmatic access to state-of-the-art text-to-speech synthesis.
              Generate natural-sounding audio in dozens of voices and languages with a single HTTP request.
              All responses are JSON unless you use the streaming endpoint, which returns raw audio bytes.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
              {[
                { icon: <Zap className="h-4 w-4 text-primary" />, label: "Low latency", desc: "Sub-second response times" },
                { icon: <Globe className="h-4 w-4 text-secondary" />, label: "9 languages", desc: "Dozens of voices" },
                { icon: <Shield className="h-4 w-4 text-emerald-400" />, label: "Secure", desc: "API key auth over HTTPS" },
              ].map((item) => (
                <div key={item.label} className="glass rounded-xl p-4 flex items-start gap-3">
                  <div className="mt-0.5">{item.icon}</div>
                  <div>
                    <p className="text-sm font-medium">{item.label}</p>
                    <p className="text-xs text-muted-foreground">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">Base URL</h3>
            <div className="glass rounded-xl p-4 flex items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-3 min-w-0">
                <Globe className="h-4 w-4 text-muted-foreground shrink-0" />
                <code className="text-sm font-mono text-foreground truncate">{BASE_URL}</code>
              </div>
              <button
                onClick={() => copyText(BASE_URL, "base-url")}
                className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors shrink-0"
              >
                {copiedId === "base-url" ? (
                  <><Check className="h-3.5 w-3.5 text-emerald-400" />Copied</>
                ) : (
                  <><Copy className="h-3.5 w-3.5" />Copy</>
                )}
              </button>
            </div>

            <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-4 text-xs text-amber-400/90 flex items-start gap-2">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>
                During development, the API is served directly from your Next.js app at <code className="font-mono">/api</code>.
                Production deployments use <code className="font-mono">https://api.resonix.ai</code>.
              </span>
            </div>
          </Section>

          {/* ── Authentication ────────────────────────────────────────────────── */}
          <Section id="authentication" title="Authentication" badge="Bearer token">
            <p className="text-muted-foreground text-sm leading-relaxed mb-6">
              All API requests must include an <code className="font-mono text-primary text-xs">Authorization</code> header
              with a valid API key. Keys are prefixed with <code className="font-mono text-primary text-xs">vx_</code>.
              Never expose your API key in client-side code or public repositories.
            </p>

            {/* Masked key widget */}
            <div className="glass rounded-xl p-4 mb-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Your API Key</span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setKeyVisible((v) => !v)}
                    className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {keyVisible ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                    {keyVisible ? "Hide" : "Reveal"}
                  </button>
                  <button
                    onClick={() => copyText(apiKey, "auth-key")}
                    className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {copiedId === "auth-key" ? (
                      <><Check className="h-3 w-3 text-emerald-400" />Copied</>
                    ) : (
                      <><Copy className="h-3 w-3" />Copy</>
                    )}
                  </button>
                </div>
              </div>
              <code className="text-sm font-mono text-foreground break-all">
                {keyVisible ? apiKey : maskedKey}
              </code>
            </div>

            <LangTabs value={codeLang} onChange={setCodeLang} />
            <CodeBlock
              id="auth-code"
              code={authCode[codeLang]}
              lang={codeLang === "js" ? "javascript" : codeLang === "python" ? "python" : "bash"}
              copiedId={copiedId}
              setCopiedId={setCopiedId}
            />
          </Section>

          {/* ── Generate Speech ───────────────────────────────────────────────── */}
          <Section id="generate" title="Generate Speech" badge="POST">
            <p className="text-muted-foreground text-sm leading-relaxed mb-6">
              Synthesize text into audio. The response contains a base64-encoded WAV file along with metadata
              about the generation. Use this endpoint when you need the full audio before playback.
            </p>

            <EndpointHeader method="POST" path="/api/tts/generate" />

            <ParamTable
              title="Request Body"
              rows={[
                { name: "text",           type: "string", required: true,  description: "Text to synthesize (max 5,000 characters)" },
                { name: "voiceId",        type: "string", required: true,  description: 'Voice ID (e.g. "af_heart"). See List Voices.' },
                { name: "speed",          type: "number", required: false, description: "Playback speed 0.25–4.0 (default 1.0)" },
                { name: "volume",         type: "number", required: false, description: "Volume multiplier 0.1–2.0 (default 1.0)" },
                { name: "responseFormat", type: "string", required: false, description: '"wav", "mp3", "opus", or "flac" (default "wav")' },
              ]}
            />

            <ResponseTable
              rows={[
                { field: "id",              type: "string", description: "Unique generation ID" },
                { field: "audioBase64",     type: "string", description: "Base64-encoded WAV audio data" },
                { field: "durationSeconds", type: "number", description: "Audio duration in seconds" },
                { field: "charCount",       type: "number", description: "Characters consumed from your quota" },
                { field: "modelUsed",       type: "string", description: "Model identifier used for inference" },
              ]}
            />

            <LangTabs value={codeLang} onChange={setCodeLang} />
            <CodeBlock
              id="generate-code"
              code={generateCode[codeLang]}
              lang={codeLang === "js" ? "javascript" : codeLang === "python" ? "python" : "bash"}
              copiedId={copiedId}
              setCopiedId={setCopiedId}
            />
          </Section>

          {/* ── Stream Speech ─────────────────────────────────────────────────── */}
          <Section id="stream" title="Stream Speech" badge="POST">
            <p className="text-muted-foreground text-sm leading-relaxed mb-6">
              Returns a raw <code className="font-mono text-primary text-xs">audio/wav</code> stream rather than a JSON
              response. Ideal for real-time playback where you want to start rendering audio before the full
              file is generated. Accepts the same parameters as Generate Speech.
            </p>

            <EndpointHeader method="POST" path="/api/tts/stream" />

            <div className="rounded-xl border border-blue-500/20 bg-blue-500/5 p-4 text-xs text-blue-400/90 flex items-start gap-2 mb-6">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>
                The streaming endpoint returns binary audio data, not JSON. Set{" "}
                <code className="font-mono">Content-Type: application/json</code> on the request but read
                the response body as a binary stream or buffer.
              </span>
            </div>

            <LangTabs value={codeLang} onChange={setCodeLang} />
            <CodeBlock
              id="stream-code"
              code={streamCode[codeLang]}
              lang={codeLang === "js" ? "javascript" : codeLang === "python" ? "python" : "bash"}
              copiedId={copiedId}
              setCopiedId={setCopiedId}
            />
          </Section>

          {/* ── List Voices ───────────────────────────────────────────────────── */}
          <Section id="voices" title="List Voices" badge="GET">
            <p className="text-muted-foreground text-sm leading-relaxed mb-6">
              Returns all available voices. Use the <code className="font-mono text-primary text-xs">id</code> field
              as the <code className="font-mono text-primary text-xs">voiceId</code> parameter in Generate and Stream requests.
            </p>

            <EndpointHeader method="GET" path="/api/voices" />

            <LangTabs value={codeLang} onChange={setCodeLang} />
            <CodeBlock
              id="voices-request-code"
              code={voicesCode[codeLang]}
              lang={codeLang === "js" ? "javascript" : codeLang === "python" ? "python" : "bash"}
              copiedId={copiedId}
              setCopiedId={setCopiedId}
            />

            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mt-6 mb-3">
              Example Response
            </h3>
            <CodeBlock
              id="voices-response"
              code={`{
  "voices": [
    {
      "id": "af_heart",
      "name": "Heart",
      "language": "en-US",
      "gender": "Female",
      "modelId": "resonix-tts",
      "tags": ["warm", "professional"]
    }
  ]
}`}
              lang="json"
              copiedId={copiedId}
              setCopiedId={setCopiedId}
            />
          </Section>

          {/* ── Language Codes ────────────────────────────────────────────────── */}
          <Section id="languages" title="Language Codes">
            <p className="text-muted-foreground text-sm leading-relaxed mb-6">
              Voices are organized by language. The language code is returned on each voice object.
              Below is a summary of supported languages and approximate voice counts.
            </p>

            <GenericTable
              headers={["Code", "Language", "Voices"]}
              rows={[
                ["en-us", "American English", "8"],
                ["en-gb", "British English",  "4"],
                ["es",    "Spanish",           "2"],
                ["fr",    "French",            "1"],
                ["hi",    "Hindi",             "2"],
                ["it",    "Italian",           "2"],
                ["ja",    "Japanese",          "2"],
                ["pt",    "Portuguese",        "2"],
                ["zh",    "Chinese",           "2"],
              ]}
            />
          </Section>

          {/* ── Error Reference ───────────────────────────────────────────────── */}
          <Section id="errors" title="Error Reference">
            <p className="text-muted-foreground text-sm leading-relaxed mb-6">
              The API uses standard HTTP status codes. Error responses include a JSON body with an{" "}
              <code className="font-mono text-primary text-xs">error</code> field describing the issue.
            </p>

            <div className="rounded-xl border border-border overflow-hidden mb-6">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-muted/30 border-b border-border">
                    <th className="text-left px-4 py-2.5 text-xs font-semibold text-muted-foreground">Error</th>
                    <th className="text-left px-4 py-2.5 text-xs font-semibold text-muted-foreground">HTTP Status</th>
                    <th className="text-left px-4 py-2.5 text-xs font-semibold text-muted-foreground">Description</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    { code: "Unauthorized",                    status: 401, desc: "Missing or invalid API key" },
                    { code: "Invalid request",                 status: 400, desc: "Request body validation failed" },
                    { code: "Monthly character limit exceeded",status: 429, desc: "Upgrade your plan for more characters" },
                    { code: "Generation failed",               status: 500, desc: "Model inference error" },
                  ].map((row, i) => (
                    <tr key={i} className={cn("border-b border-border/50 last:border-0", i % 2 === 0 ? "" : "bg-muted/10")}>
                      <td className="px-4 py-3 font-mono text-xs text-red-400">{row.code}</td>
                      <td className="px-4 py-3">
                        <span className={cn(
                          "inline-flex px-2 py-0.5 rounded text-xs font-bold font-mono",
                          row.status === 401 ? "bg-amber-500/15 text-amber-400" :
                          row.status === 400 ? "bg-blue-500/15 text-blue-400" :
                          row.status === 429 ? "bg-orange-500/15 text-orange-400" :
                          "bg-red-500/15 text-red-400"
                        )}>
                          {row.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">{row.desc}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">Error Response Shape</h3>
            <CodeBlock
              id="error-shape"
              code={`{
  "error": "Monthly character limit exceeded",
  "details": "You have used 10,000 of 10,000 characters this month."
}`}
              lang="json"
              copiedId={copiedId}
              setCopiedId={setCopiedId}
            />
          </Section>

          {/* ── Rate Limits ───────────────────────────────────────────────────── */}
          <Section id="rate-limits" title="Rate Limits">
            <p className="text-muted-foreground text-sm leading-relaxed mb-6">
              Limits are enforced per API key. When you exceed the characters-per-month quota, requests
              return a <code className="font-mono text-primary text-xs">429</code> status until the next billing cycle.
              Request-per-minute limits use a sliding window.
            </p>

            <GenericTable
              headers={["Plan", "Chars / month", "Requests / min", "Concurrent"]}
              rows={[
                [
                  <span key="free" className="inline-flex items-center gap-1.5"><Badge variant="outline" className="text-[10px] px-1.5 py-0">Free</Badge></span>,
                  "10,000", "10", "1",
                ],
                [
                  <span key="pro" className="inline-flex items-center gap-1.5"><Badge variant="default" className="text-[10px] px-1.5 py-0">Pro</Badge></span>,
                  "1,000,000", "120", "5",
                ],
                [
                  <span key="ent" className="inline-flex items-center gap-1.5"><Badge variant="secondary" className="text-[10px] px-1.5 py-0">Enterprise</Badge></span>,
                  "Unlimited", "Custom", "Custom",
                ],
              ]}
            />

            <div className="mt-6 rounded-xl border border-border bg-muted/10 p-4 text-xs text-muted-foreground">
              Rate-limit headers are returned on every response:{" "}
              <code className="font-mono text-foreground">X-RateLimit-Limit</code>,{" "}
              <code className="font-mono text-foreground">X-RateLimit-Remaining</code>, and{" "}
              <code className="font-mono text-foreground">X-RateLimit-Reset</code> (Unix timestamp).
            </div>
          </Section>

          {/* ── Quickstart ────────────────────────────────────────────────────── */}
          <Section id="quickstart" title="Quickstart Examples" badge="End-to-end">
            <p className="text-muted-foreground text-sm leading-relaxed mb-6">
              A complete example from listing voices to saving audio — copy, paste, and run in under a minute.
            </p>

            <LangTabs value={codeLang} onChange={setCodeLang} />
            <CodeBlock
              id="quickstart-code"
              code={quickstartCode[codeLang]}
              lang={codeLang === "js" ? "javascript" : codeLang === "python" ? "python" : "bash"}
              copiedId={copiedId}
              setCopiedId={setCopiedId}
            />

            <div className="mt-8 glass rounded-xl p-6 flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
                <BookOpen className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h3 className="font-display font-semibold text-sm mb-1">Need help?</h3>
                <p className="text-xs text-muted-foreground mb-3">
                  Browse the Playground to test voices interactively, or open an issue on GitHub.
                </p>
                <div className="flex items-center gap-3">
                  <a
                    href="/playground"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:text-primary/80 transition-colors"
                  >
                    <Zap className="h-3.5 w-3.5" />
                    Open Playground
                  </a>
                  <span className="text-border">·</span>
                  <a
                    href="/api-keys"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <Shield className="h-3.5 w-3.5" />
                    Manage API Keys
                  </a>
                </div>
              </div>
            </div>
          </Section>

        </div>
      </div>
    </div>
  )
}
