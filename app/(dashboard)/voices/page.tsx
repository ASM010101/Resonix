"use client"

import { useState, useRef } from "react"
import { useRouter } from "next/navigation"
import { motion } from "framer-motion"
import { Play, Square, Plus, Search, Globe, Users, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { cn } from "@/lib/utils"

type Voice = {
  id: string
  name: string
  lang: string
  gender: string
  tags: string[]
  color: string
}

const BUILTIN_VOICES: Voice[] = [
  // American English — Female
  { id: "af_heart",      name: "Heart",      lang: "English (US)", gender: "Female", tags: ["warm", "clear"],           color: "from-violet-500 to-purple-600" },
  { id: "af_bella",      name: "Bella",      lang: "English (US)", gender: "Female", tags: ["smooth", "expressive"],    color: "from-pink-500 to-rose-600" },
  { id: "af_nova",       name: "Nova",       lang: "English (US)", gender: "Female", tags: ["bright", "energetic"],     color: "from-cyan-500 to-sky-600" },
  { id: "af_sarah",      name: "Sarah",      lang: "English (US)", gender: "Female", tags: ["natural", "friendly"],     color: "from-emerald-500 to-teal-600" },
  { id: "af_aoede",      name: "Aoede",      lang: "English (US)", gender: "Female", tags: ["melodic", "warm"],         color: "from-sky-500 to-cyan-600" },
  { id: "af_jadzia",     name: "Jadzia",     lang: "English (US)", gender: "Female", tags: ["crisp", "vibrant"],        color: "from-fuchsia-500 to-violet-600" },
  { id: "af_jessica",    name: "Jessica",    lang: "English (US)", gender: "Female", tags: ["confident", "clear"],      color: "from-rose-400 to-pink-500" },
  { id: "af_kore",       name: "Kore",       lang: "English (US)", gender: "Female", tags: ["soothing", "balanced"],    color: "from-teal-500 to-cyan-600" },
  { id: "af_nicole",     name: "Nicole",     lang: "English (US)", gender: "Female", tags: ["gentle", "professional"],  color: "from-purple-400 to-violet-500" },
  { id: "af_river",      name: "River",      lang: "English (US)", gender: "Female", tags: ["natural", "flowing"],      color: "from-green-500 to-emerald-600" },
  { id: "af_sky",        name: "Sky",        lang: "English (US)", gender: "Female", tags: ["airy", "uplifting"],       color: "from-sky-400 to-blue-500" },
  // American English — Male
  { id: "am_michael",    name: "Michael",    lang: "English (US)", gender: "Male",   tags: ["deep", "authoritative"],   color: "from-indigo-500 to-blue-600" },
  { id: "am_echo",       name: "Echo",       lang: "English (US)", gender: "Male",   tags: ["clear", "neutral"],        color: "from-slate-500 to-gray-600" },
  { id: "am_liam",       name: "Liam",       lang: "English (US)", gender: "Male",   tags: ["crisp", "confident"],      color: "from-orange-500 to-amber-600" },
  { id: "am_adam",       name: "Adam",       lang: "English (US)", gender: "Male",   tags: ["resonant", "steady"],      color: "from-blue-600 to-indigo-700" },
  { id: "am_eric",       name: "Eric",       tags: ["warm", "expressive"],           lang: "English (US)", gender: "Male", color: "from-amber-600 to-orange-700" },
  { id: "am_fenrir",     name: "Fenrir",     lang: "English (US)", gender: "Male",   tags: ["bold", "powerful"],        color: "from-stone-500 to-slate-600" },
  { id: "am_onyx",       name: "Onyx",       lang: "English (US)", gender: "Male",   tags: ["deep", "commanding"],      color: "from-gray-700 to-slate-800" },
  { id: "am_puck",       name: "Puck",       lang: "English (US)", gender: "Male",   tags: ["playful", "bright"],       color: "from-lime-500 to-green-600" },
  { id: "am_santa",      name: "Santa",      lang: "English (US)", gender: "Male",   tags: ["warm", "jolly"],           color: "from-red-500 to-rose-600" },
  // British English — Female
  { id: "bf_emma",       name: "Emma",       lang: "English (UK)", gender: "Female", tags: ["british", "refined"],      color: "from-rose-500 to-pink-600" },
  { id: "bf_alice",      name: "Alice",      lang: "English (UK)", gender: "Female", tags: ["british", "elegant"],      color: "from-violet-400 to-purple-500" },
  { id: "bf_lily",       name: "Lily",       lang: "English (UK)", gender: "Female", tags: ["british", "gentle"],       color: "from-pink-300 to-rose-400" },
  // British English — Male
  { id: "bm_george",     name: "George",     lang: "English (UK)", gender: "Male",   tags: ["british", "formal"],       color: "from-blue-500 to-indigo-600" },
  { id: "bm_daniel",     name: "Daniel",     lang: "English (UK)", gender: "Male",   tags: ["british", "clear"],        color: "from-sky-500 to-blue-600" },
  { id: "bm_fable",      name: "Fable",      lang: "English (UK)", gender: "Male",   tags: ["british", "storytelling"], color: "from-emerald-600 to-teal-700" },
  { id: "bm_lewis",      name: "Lewis",      lang: "English (UK)", gender: "Male",   tags: ["british", "confident"],    color: "from-indigo-400 to-blue-500" },
  // Spanish
  { id: "ef_dora",       name: "Dora",       lang: "Spanish",      gender: "Female", tags: ["spanish", "warm"],         color: "from-amber-500 to-orange-600" },
  { id: "em_alex",       name: "Alex",       lang: "Spanish",      gender: "Male",   tags: ["spanish", "expressive"],   color: "from-yellow-500 to-amber-600" },
  { id: "em_santa",      name: "Santa",      lang: "Spanish",      gender: "Male",   tags: ["spanish", "festive"],      color: "from-red-400 to-orange-500" },
  // French
  { id: "ff_siwis",      name: "Siwis",      lang: "French",       gender: "Female", tags: ["french", "elegant"],       color: "from-pink-400 to-rose-500" },
  // Hindi
  { id: "hf_alpha",      name: "Alpha",      lang: "Hindi",        gender: "Female", tags: ["hindi", "melodic"],        color: "from-fuchsia-500 to-pink-600" },
  { id: "hf_beta",       name: "Beta",       lang: "Hindi",        gender: "Female", tags: ["hindi", "clear"],          color: "from-purple-400 to-fuchsia-500" },
  { id: "hm_omega",      name: "Omega",      lang: "Hindi",        gender: "Male",   tags: ["hindi", "resonant"],       color: "from-purple-500 to-indigo-600" },
  { id: "hm_psi",        name: "Psi",        lang: "Hindi",        gender: "Male",   tags: ["hindi", "deep"],           color: "from-violet-600 to-purple-700" },
  // Italian
  { id: "if_sara",       name: "Sara",       lang: "Italian",      gender: "Female", tags: ["italian", "expressive"],   color: "from-red-400 to-rose-500" },
  { id: "im_nicola",     name: "Nicola",     lang: "Italian",      gender: "Male",   tags: ["italian", "smooth"],       color: "from-orange-400 to-red-500" },
  // Japanese
  { id: "jf_alpha",      name: "Hana",       lang: "Japanese",     gender: "Female", tags: ["japanese", "gentle"],      color: "from-sky-400 to-cyan-500" },
  { id: "jf_gongitsune", name: "Gongitsune", lang: "Japanese",     gender: "Female", tags: ["japanese", "spirited"],    color: "from-pink-500 to-fuchsia-600" },
  { id: "jf_nezumi",     name: "Nezumi",     lang: "Japanese",     gender: "Female", tags: ["japanese", "soft"],        color: "from-slate-400 to-gray-500" },
  { id: "jf_tebukuro",   name: "Tebukuro",   lang: "Japanese",     gender: "Female", tags: ["japanese", "precise"],     color: "from-teal-400 to-sky-500" },
  { id: "jm_kumo",       name: "Kumo",       lang: "Japanese",     gender: "Male",   tags: ["japanese", "calm"],        color: "from-teal-500 to-green-600" },
  // Portuguese
  { id: "pf_dora",       name: "Dora",       lang: "Portuguese",   gender: "Female", tags: ["portuguese", "bright"],    color: "from-lime-500 to-green-600" },
  { id: "pm_alex",       name: "Alex",       lang: "Portuguese",   gender: "Male",   tags: ["portuguese", "warm"],      color: "from-green-600 to-teal-600" },
  { id: "pm_santa",      name: "Santa",      lang: "Portuguese",   gender: "Male",   tags: ["portuguese", "festive"],   color: "from-green-400 to-emerald-500" },
  // Chinese
  { id: "zf_xiaobei",    name: "Xiaobei",    lang: "Chinese",      gender: "Female", tags: ["chinese", "clear"],        color: "from-red-500 to-orange-600" },
  { id: "zf_xiaoni",     name: "Xiaoni",     lang: "Chinese",      gender: "Female", tags: ["chinese", "melodic"],      color: "from-rose-400 to-red-500" },
  { id: "zf_xiaoxiao",   name: "Xiaoxiao",   lang: "Chinese",      gender: "Female", tags: ["chinese", "bright"],       color: "from-orange-400 to-amber-500" },
  { id: "zf_xiaoyi",     name: "Xiaoyi",     lang: "Chinese",      gender: "Female", tags: ["chinese", "expressive"],   color: "from-amber-500 to-yellow-500" },
  { id: "zm_yunjian",    name: "Yunjian",    lang: "Chinese",      gender: "Male",   tags: ["chinese", "deep"],         color: "from-rose-600 to-red-700" },
  { id: "zm_yunxi",      name: "Yunxi",      lang: "Chinese",      gender: "Male",   tags: ["chinese", "smooth"],       color: "from-red-400 to-rose-500" },
  { id: "zm_yunxia",     name: "Yunxia",     lang: "Chinese",      gender: "Male",   tags: ["chinese", "resonant"],     color: "from-orange-500 to-red-600" },
  { id: "zm_yunyang",    name: "Yunyang",    lang: "Chinese",      gender: "Male",   tags: ["chinese", "confident"],    color: "from-yellow-600 to-orange-600" },
]

export default function VoicesPage() {
  const router = useRouter()
  const [search, setSearch] = useState("")
  const [loadingId, setLoadingId] = useState<string | null>(null)
  const [playingId, setPlayingId] = useState<string | null>(null)
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const blobUrlRef = useRef<string | null>(null)

  const filtered = BUILTIN_VOICES.filter(
    (v) =>
      v.name.toLowerCase().includes(search.toLowerCase()) ||
      v.lang.toLowerCase().includes(search.toLowerCase()) ||
      v.tags.some((t) => t.includes(search.toLowerCase()))
  )

  function stopCurrent() {
    if (audioRef.current) {
      audioRef.current.pause()
      audioRef.current = null
    }
    if (blobUrlRef.current) {
      URL.revokeObjectURL(blobUrlRef.current)
      blobUrlRef.current = null
    }
    setPlayingId(null)
  }

  async function handlePlay(voice: Voice) {
    // If this voice is already playing, stop it
    if (playingId === voice.id) {
      stopCurrent()
      return
    }
    // Stop whatever is currently playing
    stopCurrent()

    setLoadingId(voice.id)
    try {
      const res = await fetch("/api/tts/stream", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: "Hello! This is a preview of my voice.",
          voiceId: voice.id,
          speed: 1.0,
        }),
      })

      if (!res.ok) throw new Error(`Server responded ${res.status}`)

      const arrayBuffer = await res.arrayBuffer()
      const view = new DataView(arrayBuffer)
      const chunks: Uint8Array[] = []
      let offset = 0
      while (offset < arrayBuffer.byteLength) {
        if (offset + 4 > arrayBuffer.byteLength) break
        const len = view.getUint32(offset, true)
        offset += 4
        if (offset + len > arrayBuffer.byteLength) break
        chunks.push(new Uint8Array(arrayBuffer, offset, len))
        offset += len
      }
      
      const totalLength = chunks.reduce((acc, c) => acc + c.length, 0)
      const wavBytes = new Uint8Array(totalLength)
      let currentOffset = 0
      for (const chunk of chunks) {
        wavBytes.set(chunk, currentOffset)
        currentOffset += chunk.length
      }

      const blob = new Blob([wavBytes], { type: "audio/wav" })
      const url = URL.createObjectURL(blob)
      blobUrlRef.current = url

      const audio = new Audio(url)
      audioRef.current = audio

      audio.onended = () => {
        setPlayingId(null)
        if (blobUrlRef.current) {
          URL.revokeObjectURL(blobUrlRef.current)
          blobUrlRef.current = null
        }
        audioRef.current = null
      }

      audio.onerror = () => {
        setPlayingId(null)
        setLoadingId(null)
      }

      setLoadingId(null)
      setPlayingId(voice.id)
      audio.play()
    } catch {
      setLoadingId(null)
      setPlayingId(null)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display font-bold text-2xl">Voice Library</h1>
          <p className="text-muted-foreground text-sm">Browse and manage your voices</p>
        </div>
        <Button className="gap-2" onClick={() => router.push("/playground")}>
          <Plus className="h-4 w-4" />
          Clone a Voice
        </Button>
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
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search voices..."
              className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-border bg-muted/30 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/40"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filtered.map((v, i) => {
              const isLoading = loadingId === v.id
              const isPlaying = playingId === v.id
              return (
                <motion.div
                  key={v.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04 }}
                  className="glass rounded-2xl p-5 hover:border-primary/30 transition-all group"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div
                      className={cn(
                        "w-12 h-12 rounded-2xl bg-gradient-to-br flex items-center justify-center text-white text-xl font-bold",
                        v.color
                      )}
                    >
                      {v.name[0]}
                    </div>
                    <button
                      onClick={() => handlePlay(v)}
                      disabled={isLoading}
                      className={cn(
                        "transition-opacity w-8 h-8 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center text-primary",
                        isPlaying || isLoading
                          ? "opacity-100"
                          : "opacity-0 group-hover:opacity-100"
                      )}
                      aria-label={isPlaying ? `Stop ${v.name}` : `Preview ${v.name}`}
                    >
                      {isLoading ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : isPlaying ? (
                        <Square className="h-3 w-3 fill-current" />
                      ) : (
                        <Play className="h-3.5 w-3.5 fill-current ml-0.5" />
                      )}
                    </button>
                  </div>

                  <h3 className="font-semibold text-foreground mb-0.5">{v.name}</h3>

                  <div className="flex items-center gap-1.5 mb-3">
                    <Globe className="h-3 w-3 text-muted-foreground" />
                    <span className="text-xs text-muted-foreground">{v.lang}</span>
                    <span className="text-muted-foreground text-xs">&middot;</span>
                    <Users className="h-3 w-3 text-muted-foreground" />
                    <span className="text-xs text-muted-foreground">{v.gender}</span>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {v.tags.map((tag) => (
                      <Badge key={tag} variant="secondary" className="text-xs py-0 px-2">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </motion.div>
              )
            })}
          </div>
        </TabsContent>

        <TabsContent value="my" className="mt-6">
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mb-4">
              <Users className="h-7 w-7 text-muted-foreground" />
            </div>
            <h3 className="font-display font-semibold text-lg mb-2">No custom voices yet</h3>
            <p className="text-muted-foreground text-sm mb-6 max-w-sm">
              Clone any voice from a 10-second sample and use it across all your generations.
            </p>
            <Button className="gap-2" onClick={() => router.push("/playground")}>
              <Plus className="h-4 w-4" />
              Clone Your First Voice
            </Button>
          </div>
        </TabsContent>

        <TabsContent value="community" className="mt-6">
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <Badge variant="secondary" className="mb-4">
              Coming Soon
            </Badge>
            <h3 className="font-display font-semibold text-lg mb-2">Community Voices</h3>
            <p className="text-muted-foreground text-sm max-w-sm">
              Browse and use voices shared by the Resonix community. Coming in the next release.
            </p>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
