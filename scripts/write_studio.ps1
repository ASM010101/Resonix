$base = "C:\Users\amash\OneDrive\Desktop\Voxentra AI"

# Studio page
$studioPage = @"
import type { Metadata } from "next"
import { VoiceStudio } from "@/components/dashboard/voice-studio"

export const metadata: Metadata = { title: "Voice Studio" }

export default function StudioPage() {
  return <VoiceStudio />
}
"@
Set-Content -Path "$base\app\(dashboard)\studio\page.tsx" -Value $studioPage -Encoding UTF8
Write-Host "studio page done"

# Voice Studio component
$voiceStudio = @'
"use client"

import { useState, useRef, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Mic2, Play, Pause, SkipBack, SkipForward, Download, Volume2, VolumeX, Clock, Sparkles, Search } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Slider } from "@/components/ui/slider"
import { cn } from "@/lib/utils"
import { formatDuration } from "@/lib/utils"

const VOICES = [
  { id: "af_heart", name: "Aria", lang: "EN", gender: "F", color: "from-violet-500 to-purple-600" },
  { id: "af_nova", name: "Nova", lang: "EN", gender: "F", color: "from-cyan-500 to-sky-600" },
  { id: "am_atlas", name: "Atlas", lang: "EN", gender: "M", color: "from-indigo-500 to-blue-600" },
  { id: "af_luna", name: "Luna", lang: "EN", gender: "F", color: "from-emerald-500 to-teal-600" },
  { id: "am_echo", name: "Echo", lang: "EN", gender: "M", color: "from-slate-500 to-gray-600" },
  { id: "af_river", name: "River", lang: "EN", gender: "N", color: "from-green-500 to-emerald-600" },
  { id: "am_sage", name: "Sage", lang: "EN", gender: "M", color: "from-orange-500 to-amber-600" },
  { id: "af_ember", name: "Ember", lang: "EN", gender: "F", color: "from-rose-500 to-pink-600" },
]

const EMOTIONS = ["Neutral", "Happy", "Sad", "Angry", "Excited", "Calm"]
const MAX_CHARS = 5000
const BAR_HEIGHTS = [30,55,80,60,90,45,75,50,85,40,70,55,95,35,65,80,45,70,55,85,40,75,60,90,50,35,80,65,45,70,55,85,40,75,60,90,50,35,65,80]

function AudioPlayer({ audioUrl, onEnded }: { audioUrl: string; onEnded: () => void }) {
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
          <button onClick={() => skip(-5)} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"><SkipBack className="h-4 w-4" /></button>
          <button onClick={toggle} className="w-10 h-10 rounded-full bg-primary flex items-center justify-center glow-primary-sm hover:opacity-90 transition-opacity">
            {playing ? <Pause className="h-4 w-4 text-white fill-white" /> : <Play className="h-4 w-4 text-white fill-white ml-0.5" />}
          </button>
          <button onClick={() => skip(5)} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"><SkipForward className="h-4 w-4" /></button>
          <button onClick={() => setMuted(!muted)} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors">
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>
        </div>
        <span className="text-xs font-mono text-muted-foreground">{formatDuration(current)} / {formatDuration(duration)}</span>
        <a href={audioUrl} download="voxentra-audio.wav">
          <button className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"><Download className="h-4 w-4" /></button>
        </a>
      </div>
    </div>
  )
}

export function VoiceStudio() {
  const [text, setText] = useState("")
  const [voice, setVoice] = useState(VOICES[0])
  const [emotion, setEmotion] = useState("Neutral")
  const [speed, setSpeed] = useState([1.0])
  const [pitch, setPitch] = useState([0])
  const [generating, setGenerating] = useState(false)
  const [audioUrl, setAudioUrl] = useState<string | null>(null)
  const [search, setSearch] = useState("")
  const [history, setHistory] = useState<Array<{ text: string; voice: string; url: string; at: Date }>>([])

  const filteredVoices = VOICES.filter((v) => v.name.toLowerCase().includes(search.toLowerCase()))

  const generate = async () => {
    if (!text.trim()) { toast.error("Please enter some text"); return }
    setGenerating(true); setAudioUrl(null)
    try {
      const res = await fetch("/api/tts/generate", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, voiceId: voice.id, speed: speed[0], pitch: pitch[0], emotion: emotion.toLowerCase() }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Generation failed")
      if (data.audioBase64) {
        const bytes = Uint8Array.from(atob(data.audioBase64), (c) => c.charCodeAt(0))
        const blob = new Blob([bytes], { type: "audio/wav" })
        const url = URL.createObjectURL(blob)
        setAudioUrl(url)
        setHistory((prev) => [{ text, voice: voice.name, url, at: new Date() }, ...prev.slice(0, 9)])
        toast.success("Voice generated!")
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
          <div className="glass rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">Your Text</label>
              <span className={cn("text-xs font-mono", text.length > MAX_CHARS * 0.9 ? "text-destructive" : "text-muted-foreground")}>
                {text.length.toLocaleString()} / {MAX_CHARS.toLocaleString()}
              </span>
            </div>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value.slice(0, MAX_CHARS))}
              placeholder="Type or paste your text here. Voxentra will bring it to life..."
              className="w-full min-h-52 resize-none bg-transparent border-0 outline-none text-foreground placeholder:text-muted-foreground/50 text-base leading-relaxed"
            />
            <div className="flex flex-wrap gap-2 pt-2 border-t border-border">
              <span className="text-xs text-muted-foreground self-center mr-1">Emotion:</span>
              {EMOTIONS.map((e) => (
                <button key={e} onClick={() => setEmotion(e)}
                  className={cn("px-3 py-1 rounded-full text-xs font-medium transition-all border", emotion === e
                    ? "bg-primary/15 border-primary/30 text-primary"
                    : "border-border text-muted-foreground hover:border-primary/20 hover:text-foreground"
                  )}>
                  {e}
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
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search voices..."
                className="w-full pl-8 pr-3 py-2 text-xs rounded-lg bg-muted/50 border border-border text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-primary/40" />
            </div>
            <div className="grid grid-cols-2 gap-2 max-h-52 overflow-y-auto pr-1">
              {filteredVoices.map((v) => (
                <button key={v.id} onClick={() => setVoice(v)}
                  className={cn("flex items-center gap-2 p-2.5 rounded-xl border text-left transition-all",
                    voice.id === v.id ? "border-primary/40 bg-primary/8" : "border-border hover:border-primary/20 bg-muted/30"
                  )}>
                  <div className={cn("w-7 h-7 rounded-lg bg-gradient-to-br shrink-0 flex items-center justify-center text-white text-xs font-bold", v.color)}>
                    {v.name[0]}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-medium truncate">{v.name}</p>
                    <p className="text-xs text-muted-foreground">{v.gender} · {v.lang}</p>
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
              <Slider value={speed} onValueChange={setSpeed} min={0.5} max={2.0} step={0.1} />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs text-muted-foreground">Pitch</label>
                <span className="text-xs font-mono">{pitch[0] > 0 ? "+" : ""}{pitch[0]}</span>
              </div>
              <Slider value={pitch} onValueChange={setPitch} min={-10} max={10} step={1} />
            </div>
          </div>
        </div>
      </div>

      {/* Audio Player */}
      <AnimatePresence>
        {audioUrl && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <AudioPlayer audioUrl={audioUrl} onEnded={() => {}} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* History */}
      {history.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-sm font-semibold flex items-center gap-2"><Clock className="h-4 w-4" />Recent Generations</h3>
          {history.map((item, i) => (
            <div key={i} className="glass rounded-xl px-4 py-3 flex items-center gap-3">
              <button onClick={() => setAudioUrl(item.url)} className="w-7 h-7 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center text-primary hover:bg-primary/20 transition-colors shrink-0">
                <Play className="h-3 w-3 fill-current ml-0.5" />
              </button>
              <p className="flex-1 text-sm truncate">{item.text.slice(0, 80)}{item.text.length > 80 ? "..." : ""}</p>
              <span className="text-xs text-muted-foreground shrink-0">{item.voice}</span>
              <a href={item.url} download className="p-1 text-muted-foreground hover:text-foreground shrink-0"><Download className="h-3.5 w-3.5" /></a>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
'@
Set-Content -Path "$base\components\dashboard\voice-studio.tsx" -Value $voiceStudio -Encoding UTF8
Write-Host "voice studio done"
