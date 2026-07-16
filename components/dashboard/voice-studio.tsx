"use client"

import { useState, useRef, useEffect } from "react"
import { useQueryClient } from "@tanstack/react-query"
import { motion, AnimatePresence } from "framer-motion"
import { Mic2, Play, Pause, SkipBack, SkipForward, Download, Volume2, VolumeX, Clock, Sparkles, Search, ChevronDown } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Slider } from "@/components/ui/slider"
import { cn, formatDuration } from "@/lib/utils"
import { useUsage } from "@/lib/hooks"

const VOICES = [
  // American English — Female
  { id: "af_heart",      name: "Heart",      lang: "en-us", gender: "F", color: "from-violet-500 to-purple-600" },
  { id: "af_bella",      name: "Bella",      lang: "en-us", gender: "F", color: "from-pink-500 to-rose-600" },
  { id: "af_nova",       name: "Nova",       lang: "en-us", gender: "F", color: "from-cyan-500 to-sky-600" },
  { id: "af_sarah",      name: "Sarah",      lang: "en-us", gender: "F", color: "from-emerald-500 to-teal-600" },
  { id: "af_aoede",      name: "Aoede",      lang: "en-us", gender: "F", color: "from-sky-500 to-cyan-600" },
  { id: "af_jadzia",     name: "Jadzia",     lang: "en-us", gender: "F", color: "from-fuchsia-500 to-violet-600" },
  { id: "af_jessica",    name: "Jessica",    lang: "en-us", gender: "F", color: "from-rose-400 to-pink-500" },
  { id: "af_kore",       name: "Kore",       lang: "en-us", gender: "F", color: "from-teal-500 to-cyan-600" },
  { id: "af_nicole",     name: "Nicole",     lang: "en-us", gender: "F", color: "from-purple-400 to-violet-500" },
  { id: "af_river",      name: "River",      lang: "en-us", gender: "F", color: "from-green-500 to-emerald-600" },
  { id: "af_sky",        name: "Sky",        lang: "en-us", gender: "F", color: "from-sky-400 to-blue-500" },
  // American English — Male
  { id: "am_michael",    name: "Michael",    lang: "en-us", gender: "M", color: "from-indigo-500 to-blue-600" },
  { id: "am_echo",       name: "Echo",       lang: "en-us", gender: "M", color: "from-slate-500 to-gray-600" },
  { id: "am_liam",       name: "Liam",       lang: "en-us", gender: "M", color: "from-orange-500 to-amber-600" },
  { id: "am_adam",       name: "Adam",       lang: "en-us", gender: "M", color: "from-blue-600 to-indigo-700" },
  { id: "am_eric",       name: "Eric",       lang: "en-us", gender: "M", color: "from-amber-600 to-orange-700" },
  { id: "am_fenrir",     name: "Fenrir",     lang: "en-us", gender: "M", color: "from-stone-500 to-slate-600" },
  { id: "am_onyx",       name: "Onyx",       lang: "en-us", gender: "M", color: "from-gray-700 to-slate-800" },
  { id: "am_puck",       name: "Puck",       lang: "en-us", gender: "M", color: "from-lime-500 to-green-600" },
  { id: "am_santa",      name: "Santa",      lang: "en-us", gender: "M", color: "from-red-500 to-rose-600" },
  // British English — Female
  { id: "bf_emma",       name: "Emma",       lang: "en-gb", gender: "F", color: "from-rose-500 to-pink-600" },
  { id: "bf_alice",      name: "Alice",      lang: "en-gb", gender: "F", color: "from-violet-400 to-purple-500" },
  { id: "bf_lily",       name: "Lily",       lang: "en-gb", gender: "F", color: "from-pink-300 to-rose-400" },
  // British English — Male
  { id: "bm_george",     name: "George",     lang: "en-gb", gender: "M", color: "from-blue-500 to-indigo-600" },
  { id: "bm_daniel",     name: "Daniel",     lang: "en-gb", gender: "M", color: "from-sky-500 to-blue-600" },
  { id: "bm_fable",      name: "Fable",      lang: "en-gb", gender: "M", color: "from-emerald-600 to-teal-700" },
  { id: "bm_lewis",      name: "Lewis",      lang: "en-gb", gender: "M", color: "from-indigo-400 to-blue-500" },
  // Spanish
  { id: "ef_dora",       name: "Dora",       lang: "es",    gender: "F", color: "from-amber-500 to-orange-600" },
  { id: "em_alex",       name: "Alex",       lang: "es",    gender: "M", color: "from-yellow-500 to-amber-600" },
  { id: "em_santa",      name: "Santa",      lang: "es",    gender: "M", color: "from-red-400 to-orange-500" },
  // French
  { id: "ff_siwis",      name: "Siwis",      lang: "fr",    gender: "F", color: "from-pink-400 to-rose-500" },
  // Hindi
  { id: "hf_alpha",      name: "Alpha",      lang: "hi",    gender: "F", color: "from-fuchsia-500 to-pink-600" },
  { id: "hf_beta",       name: "Beta",       lang: "hi",    gender: "F", color: "from-purple-400 to-fuchsia-500" },
  { id: "hm_omega",      name: "Omega",      lang: "hi",    gender: "M", color: "from-purple-500 to-indigo-600" },
  { id: "hm_psi",        name: "Psi",        lang: "hi",    gender: "M", color: "from-violet-600 to-purple-700" },
  // Italian
  { id: "if_sara",       name: "Sara",       lang: "it",    gender: "F", color: "from-red-400 to-rose-500" },
  { id: "im_nicola",     name: "Nicola",     lang: "it",    gender: "M", color: "from-orange-400 to-red-500" },
  // Japanese
  { id: "jf_alpha",      name: "Hana",       lang: "ja",    gender: "F", color: "from-sky-400 to-cyan-500" },
  { id: "jf_gongitsune", name: "Gongitsune", lang: "ja",    gender: "F", color: "from-pink-500 to-fuchsia-600" },
  { id: "jf_nezumi",     name: "Nezumi",     lang: "ja",    gender: "F", color: "from-slate-400 to-gray-500" },
  { id: "jf_tebukuro",   name: "Tebukuro",   lang: "ja",    gender: "F", color: "from-teal-400 to-sky-500" },
  { id: "jm_kumo",       name: "Kumo",       lang: "ja",    gender: "M", color: "from-teal-500 to-green-600" },
  // Portuguese
  { id: "pf_dora",       name: "Dora",       lang: "pt",    gender: "F", color: "from-lime-500 to-green-600" },
  { id: "pm_alex",       name: "Alex",       lang: "pt",    gender: "M", color: "from-green-600 to-teal-600" },
  { id: "pm_santa",      name: "Santa",      lang: "pt",    gender: "M", color: "from-green-400 to-emerald-500" },
  // American English — Pocket TTS (Kyutai) voices
  { id: "alba",    name: "Alba",    lang: "en-us", gender: "F", color: "from-violet-400 to-indigo-500" },
  { id: "cosette", name: "Cosette", lang: "en-us", gender: "F", color: "from-rose-400 to-pink-500" },
  { id: "fantine", name: "Fantine", lang: "en-us", gender: "F", color: "from-amber-400 to-orange-500" },
  { id: "eponine", name: "Eponine", lang: "en-us", gender: "F", color: "from-teal-400 to-cyan-500" },
  { id: "azelma",  name: "Azelma",  lang: "en-us", gender: "F", color: "from-emerald-400 to-teal-500" },
  { id: "marius",  name: "Marius",  lang: "en-us", gender: "M", color: "from-blue-400 to-indigo-500" },
  { id: "javert",  name: "Javert",  lang: "en-us", gender: "M", color: "from-slate-500 to-gray-600" },
  { id: "jean",    name: "Jean",    lang: "en-us", gender: "M", color: "from-stone-500 to-slate-600" },
  // Chinese
  { id: "zf_xiaobei",    name: "Xiaobei",    lang: "zh",    gender: "F", color: "from-red-500 to-orange-600" },
  { id: "zf_xiaoni",     name: "Xiaoni",     lang: "zh",    gender: "F", color: "from-rose-400 to-red-500" },
  { id: "zf_xiaoxiao",   name: "Xiaoxiao",   lang: "zh",    gender: "F", color: "from-orange-400 to-amber-500" },
  { id: "zf_xiaoyi",     name: "Xiaoyi",     lang: "zh",    gender: "F", color: "from-amber-500 to-yellow-500" },
  { id: "zm_yunjian",    name: "Yunjian",    lang: "zh",    gender: "M", color: "from-rose-600 to-red-700" },
  { id: "zm_yunxi",      name: "Yunxi",      lang: "zh",    gender: "M", color: "from-red-400 to-rose-500" },
  { id: "zm_yunxia",     name: "Yunxia",     lang: "zh",    gender: "M", color: "from-orange-500 to-red-600" },
  { id: "zm_yunyang",    name: "Yunyang",    lang: "zh",    gender: "M", color: "from-yellow-600 to-orange-600" },
]

const LANGUAGES = [
  { code: "all",   label: "All Languages" },
  { code: "en-us", label: "🇺🇸 American English" },
  { code: "en-gb", label: "🇬🇧 British English" },
  { code: "es",    label: "🇪🇸 Spanish" },
  { code: "fr",    label: "🇫🇷 French" },
  { code: "hi",    label: "🇮🇳 Hindi" },
  { code: "it",    label: "🇮🇹 Italian" },
  { code: "ja",    label: "🇯🇵 Japanese" },
  { code: "pt",    label: "🇧🇷 Portuguese" },
  { code: "zh",    label: "🇨🇳 Chinese" },
]

const POCKET_TTS_IDS = new Set(["alba", "cosette", "fantine", "eponine", "azelma", "marius", "javert", "jean"])

const OUTPUT_FORMATS = ["wav", "mp3", "opus", "flac"] as const
const MAX_CHARS = 5000
const BAR_HEIGHTS = [30,55,80,60,90,45,75,50,85,40,70,55,95,35,65,80,45,70,55,85,40,75,60,90,50,35,80,65,45,70,55,85,40,75,60,90,50,35,65,80]

function AudioPlayer({ audioUrl, onEnded, format = "wav" }: { audioUrl: string; onEnded: () => void; format?: string }) {
  const ref = useRef<HTMLAudioElement>(null)
  const [playing, setPlaying] = useState(false)
  const [progress, setProgress] = useState(0)
  const [current, setCurrent] = useState(0)
  const [duration, setDuration] = useState(0)
  const [muted, setMuted] = useState(false)

  useEffect(() => {
    const a = ref.current
    if (!a) return
    const onTime = () => { setCurrent(a.currentTime); setProgress((a.currentTime / a.duration) * 100 || 0) }
    const onMeta = () => setDuration(a.duration)
    const onEnd = () => { setPlaying(false); onEnded() }
    a.addEventListener("timeupdate", onTime)
    a.addEventListener("loadedmetadata", onMeta)
    a.addEventListener("ended", onEnd)
    return () => { a.removeEventListener("timeupdate", onTime); a.removeEventListener("loadedmetadata", onMeta); a.removeEventListener("ended", onEnd) }
  }, [onEnded])

  const toggle = () => { if (!ref.current) return; if (playing) { ref.current.pause(); setPlaying(false) } else { ref.current.play(); setPlaying(true) } }
  const skip = (s: number) => { if (ref.current) ref.current.currentTime = Math.max(0, Math.min(duration, current + s)) }
  const seek = (e: React.MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    const pct = (e.clientX - r.left) / r.width
    if (ref.current) { ref.current.currentTime = pct * duration; setProgress(pct * 100) }
  }

  return (
    <div className="glass rounded-2xl p-5">
      <audio ref={ref} src={audioUrl} muted={muted} />
      <div className="flex items-end gap-0.5 h-12 mb-4">
        {BAR_HEIGHTS.map((h, i) => (
          <div key={i} className={cn("flex-1 rounded-full transition-colors", (i / BAR_HEIGHTS.length) * 100 <= progress ? "bg-primary" : "bg-muted")}
            style={{ height: playing ? `${h}%` : `${h * 0.5}%` }} />
        ))}
      </div>
      <div className="w-full h-1 bg-muted rounded-full mb-4 cursor-pointer" onClick={seek}>
        <div className="h-1 bg-primary rounded-full transition-all" style={{ width: `${progress}%` }} />
      </div>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button onClick={() => skip(-5)} aria-label="Skip back 5 seconds" className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"><SkipBack className="h-4 w-4" /></button>
          <button onClick={toggle} aria-label={playing ? "Pause audio" : "Play audio"} className="w-10 h-10 rounded-full bg-primary flex items-center justify-center glow-primary-sm hover:opacity-90 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2">
            {playing ? <Pause className="h-4 w-4 text-white fill-white" /> : <Play className="h-4 w-4 text-white fill-white ml-0.5" />}
          </button>
          <button onClick={() => skip(5)} aria-label="Skip forward 5 seconds" className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"><SkipForward className="h-4 w-4" /></button>
          <button onClick={() => setMuted(!muted)} aria-label={muted ? "Unmute audio" : "Mute audio"} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>
        </div>
        <span className="text-xs font-mono text-muted-foreground">{formatDuration(current)} / {formatDuration(duration)}</span>
        <a href={audioUrl} download={`resonix-audio.${format}`}>
          <button aria-label="Download audio" className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"><Download className="h-4 w-4" /></button>
        </a>
      </div>
    </div>
  )
}

interface HistoryItem {
  text: string
  voice: string
  url: string
  at: Date
  duration?: number
}

export function VoiceStudio() {
  const queryClient = useQueryClient()
  const [text, setText] = useState("")
  const [voice, setVoice] = useState(VOICES[0])
  const [speed, setSpeed] = useState([1.0])
  const [volume, setVolume] = useState([1.0])
  const [outputFormat, setOutputFormat] = useState<typeof OUTPUT_FORMATS[number]>("wav")
  const [generating, setGenerating] = useState(false)
  const [audioUrl, setAudioUrl] = useState<string | null>(null)
  const [search, setSearch] = useState("")
  const [langFilter, setLangFilter] = useState("all")
  const [history, setHistory] = useState<HistoryItem[]>([])
  const [langOpen, setLangOpen] = useState(false)
  const langSelectRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (langSelectRef.current && !langSelectRef.current.contains(e.target as Node)) setLangOpen(false)
    }
    document.addEventListener("mousedown", handler)
    return () => document.removeEventListener("mousedown", handler)
  }, [])

  const { data: usageData } = useUsage()

  useEffect(() => {
    if (!usageData?.recentGenerations) return
    const seeded: HistoryItem[] = usageData.recentGenerations.map((g) => {
      const voiceMeta = VOICES.find((v) => v.id === g.voiceId)
      return {
        text: g.text,
        voice: voiceMeta?.name ?? g.voiceId,
        url: "",
        at: new Date(g.createdAt),
        duration: g.durationSeconds ?? undefined,
      }
    })
    setHistory(seeded)
  }, [usageData?.recentGenerations])

  const filteredVoices = VOICES.filter((v) => {
    const matchesLang = langFilter === "all" || v.lang === langFilter
    const matchesSearch = v.name.toLowerCase().includes(search.toLowerCase())
    return matchesLang && matchesSearch
  })

  const mimeMap: Record<string, string> = { wav: "audio/wav", mp3: "audio/mpeg", opus: "audio/opus", flac: "audio/flac" }

  const generate = async () => {
    if (!text.trim()) { toast.error("Please enter some text"); return }
    setGenerating(true); setAudioUrl(null)
    try {
      const res = await fetch("/api/tts/generate", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, voiceId: voice.id, speed: speed[0], volume: volume[0], responseFormat: outputFormat }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Generation failed")
      if (data.audioBase64) {
        const bytes = Uint8Array.from(atob(data.audioBase64), (c) => c.charCodeAt(0))
        const blob = new Blob([bytes], { type: mimeMap[outputFormat] || "audio/wav" })
        const url = URL.createObjectURL(blob)
        setAudioUrl(url)
        setHistory((prev) => [{ text, voice: voice.name, url, at: new Date() }, ...prev.slice(0, 9)])
        toast.success("Voice generated!")
        queryClient.invalidateQueries({ queryKey: ["usage"] })
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Generation failed")
    } finally { setGenerating(false) }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display font-bold text-2xl">Voice Studio</h1>
          <p className="text-muted-foreground text-sm">Transform text into lifelike speech</p>
        </div>
        <Badge variant="secondary" className="gap-1"><Mic2 className="h-3 w-3" />Studio</Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Text Input Panel */}
        <div className="lg:col-span-3 space-y-4">
          <div className="glass text-input-container rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">Your Text</label>
              <span className={cn(
                "text-xs font-mono tabular-nums transition-colors",
                text.length > MAX_CHARS * 0.9
                  ? "text-destructive font-semibold"
                  : text.length > MAX_CHARS * 0.75
                  ? "text-amber-500"
                  : "text-muted-foreground"
              )}>
                {text.length.toLocaleString()} / {MAX_CHARS.toLocaleString()}
              </span>
            </div>
            <div className="w-full h-0.5 bg-muted rounded-full overflow-hidden">
              <div
                className={cn(
                  "h-full rounded-full transition-all duration-300",
                  text.length / MAX_CHARS > 0.9 ? "bg-destructive" : text.length / MAX_CHARS > 0.75 ? "bg-amber-500" : "bg-primary/40"
                )}
                style={{ width: `${(text.length / MAX_CHARS) * 100}%` }}
              />
            </div>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value.slice(0, MAX_CHARS))}
              placeholder="Type or paste your text here. Resonix will bring it to life..."
              className="w-full min-h-52 resize-none bg-transparent border-0 outline-none text-foreground placeholder:text-muted-foreground/40 text-base leading-relaxed"
            />
            <div className="flex flex-wrap gap-2 pt-2 border-t border-border">
              <span className="text-xs text-muted-foreground self-center mr-1">Format:</span>
              {OUTPUT_FORMATS.map((f) => (
                <button key={f} onClick={() => setOutputFormat(f)}
                  className={cn("px-3 py-1 rounded-full text-xs font-medium transition-all border uppercase", outputFormat === f
                    ? "bg-primary/15 border-primary/30 text-primary"
                    : "border-border text-muted-foreground hover:border-primary/20 hover:text-foreground"
                  )}>
                  {f}
                </button>
              ))}
            </div>
          </div>
          <Button size="lg" className="w-full h-14 text-base glow-primary" loading={generating} onClick={generate}>
            {generating ? "Generating..." : <><Sparkles className="h-5 w-5 mr-2" />Generate Voice</>}
          </Button>
        </div>

        {/* Voice + Controls Panel */}
        <div className="lg:col-span-2 space-y-4">
          <div className="glass rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold">Voice</h3>
              <Badge variant="outline" className="text-xs">{voice.name}</Badge>
            </div>
            <div className="relative mb-2" ref={langSelectRef}>
              <button
                onClick={() => setLangOpen(p => !p)}
                className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-muted/40 border border-border hover:border-primary/30 text-xs font-medium text-foreground transition-all focus:outline-none"
              >
                <span>{LANGUAGES.find(l => l.code === langFilter)?.label ?? "All Languages"}</span>
                <ChevronDown className={cn("h-3.5 w-3.5 text-muted-foreground transition-transform duration-200", langOpen && "rotate-180")} />
              </button>
              {langOpen && (
                <div className="absolute z-50 top-full mt-1.5 w-full bg-card rounded-xl border border-border overflow-hidden shadow-xl">
                  {LANGUAGES.map(l => (
                    <button
                      key={l.code}
                      onClick={() => {
                        setLangFilter(l.code)
                        setVoice(l.code === "all" ? VOICES[0] : (VOICES.find(v => v.lang === l.code) ?? VOICES[0]))
                        setLangOpen(false)
                      }}
                      className={cn(
                        "w-full flex items-center px-3 py-2 text-xs text-left transition-colors",
                        l.code === langFilter ? "bg-primary/15 text-primary font-medium" : "text-foreground hover:bg-muted/60"
                      )}
                    >
                      {l.label}
                      {l.code === langFilter && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-primary" />}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search voices..."
                className="w-full pl-8 pr-3 py-2 text-xs rounded-lg bg-muted/50 border border-border text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-primary/40" />
            </div>
            <div className="grid grid-cols-2 gap-2 max-h-52 overflow-y-auto pr-1">
              {filteredVoices.map((v) => (
                <button key={v.id} onClick={() => setVoice(v)}
                  className={cn("flex items-center gap-2 p-2.5 rounded-xl border text-left transition-all",
                    voice.id === v.id ? "border-primary/40 bg-primary/10" : "border-border hover:border-primary/20 bg-muted/30"
                  )}>
                  <div className={cn("w-7 h-7 rounded-lg bg-gradient-to-br shrink-0 flex items-center justify-center text-white text-xs font-bold", v.color)}>
                    {v.name[0]}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-medium truncate">{v.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {v.gender === "F" ? "Female" : "Male"}
                      {POCKET_TTS_IDS.has(v.id) && <span className="ml-1 opacity-50">· Kyutai</span>}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="glass rounded-2xl p-5 space-y-4">
            <h3 className="text-sm font-semibold">Controls</h3>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs text-muted-foreground">Speed</label>
                <span className="text-xs font-mono">{speed[0].toFixed(1)}x</span>
              </div>
              <Slider value={speed} onValueChange={setSpeed} min={0.25} max={4.0} step={0.05} />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs text-muted-foreground">Volume</label>
                <span className="text-xs font-mono">{(volume[0] * 100).toFixed(0)}%</span>
              </div>
              <Slider value={volume} onValueChange={setVolume} min={0.1} max={2.0} step={0.05} />
            </div>
          </div>
        </div>
      </div>

      {/* Audio Player */}
      <AnimatePresence>
        {audioUrl && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <AudioPlayer audioUrl={audioUrl} onEnded={() => {}} format={outputFormat} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* History */}
      {history.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-sm font-semibold flex items-center gap-2"><Clock className="h-4 w-4" />Recent Generations</h3>
          {history.map((item, i) => (
            <div key={i} className="glass rounded-xl px-4 py-3 flex items-center gap-3">
              {item.url ? (
                <button onClick={() => setAudioUrl(item.url)} aria-label="Replay generation" className="w-7 h-7 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center text-primary hover:bg-primary/20 transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
                  <Play className="h-3 w-3 fill-current ml-0.5" />
                </button>
              ) : (
                <div className="w-7 h-7 rounded-full bg-muted/50 border border-border flex items-center justify-center shrink-0">
                  <Clock className="h-3 w-3 text-muted-foreground" />
                </div>
              )}
              <p className="flex-1 text-sm truncate">{item.text.slice(0, 80)}{item.text.length > 80 ? "..." : ""}</p>
              <span className="text-xs text-muted-foreground shrink-0">{item.voice}</span>
              {item.duration != null && (
                <span className="text-xs text-muted-foreground shrink-0">{formatDuration(item.duration)}</span>
              )}
              <span className="text-xs text-muted-foreground shrink-0">{item.at.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
              {item.url && (
                <a href={item.url} download className="p-1 text-muted-foreground hover:text-foreground shrink-0"><Download className="h-3.5 w-3.5" /></a>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
