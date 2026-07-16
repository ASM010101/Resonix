"use client"

import { useState, useRef, useEffect, useCallback } from "react"
import { useQueryClient } from "@tanstack/react-query"
import { motion, AnimatePresence } from "framer-motion"
import {
  Sparkles,
  Columns2,
  Play,
  Pause,
  Download,
  Volume2,
  VolumeX,
  Clock,
  Zap,
  SkipBack,
  SkipForward,
  ChevronDown,
  RotateCcw,
  Mic,
  Upload,
  X,
} from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Slider } from "@/components/ui/slider"
import { cn, formatDuration } from "@/lib/utils"
import { useVoiceProfiles } from "@/lib/hooks"

// ─── Data ────────────────────────────────────────────────────────────────────

const LANGUAGES = [
  { code: "en-us", label: "American English", flag: "🇺🇸" },
  { code: "en-gb", label: "British English", flag: "🇬🇧" },
  { code: "es", label: "Spanish", flag: "🇪🇸" },
  { code: "fr", label: "French", flag: "🇫🇷" },
  { code: "hi", label: "Hindi", flag: "🇮🇳" },
  { code: "it", label: "Italian", flag: "🇮🇹" },
  { code: "ja", label: "Japanese", flag: "🇯🇵" },
  { code: "pt", label: "Portuguese", flag: "🇧🇷" },
  { code: "zh", label: "Chinese", flag: "🇨🇳" },
]

const ALL_VOICES = [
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
  // American English — Pocket TTS (Kyutai) voices
  { id: "alba",    name: "Alba",    lang: "en-us", gender: "F", color: "from-violet-400 to-indigo-500" },
  { id: "cosette", name: "Cosette", lang: "en-us", gender: "F", color: "from-rose-400 to-pink-500" },
  { id: "fantine", name: "Fantine", lang: "en-us", gender: "F", color: "from-amber-400 to-orange-500" },
  { id: "eponine", name: "Eponine", lang: "en-us", gender: "F", color: "from-teal-400 to-cyan-500" },
  { id: "azelma",  name: "Azelma",  lang: "en-us", gender: "F", color: "from-emerald-400 to-teal-500" },
  { id: "marius",  name: "Marius",  lang: "en-us", gender: "M", color: "from-blue-400 to-indigo-500" },
  { id: "javert",  name: "Javert",  lang: "en-us", gender: "M", color: "from-slate-500 to-gray-600" },
  { id: "jean",    name: "Jean",    lang: "en-us", gender: "M", color: "from-stone-500 to-slate-600" },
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

const POCKET_TTS_IDS = new Set(["alba", "cosette", "fantine", "eponine", "azelma", "marius", "javert", "jean"])

const TEMPLATES_BY_LANG: Record<string, { label: string; text: string }[]> = {
  "en-us": [
    { label: "Podcast",      text: "Welcome back to another episode. Today we're diving deep into something that'll completely change the way you think about voice technology." },
    { label: "Ad Copy",      text: "Introducing Resonix — the voice AI platform that sounds impossibly real. Try it free today and hear the difference." },
    { label: "Audiobook",    text: "The sun had just begun to set over the horizon, casting long golden shadows across the empty street. She stood there, waiting, wondering if he would ever come back." },
    { label: "Announcement", text: "Attention all passengers: Flight 247 to New York is now boarding at Gate 12. Please have your boarding pass and identification ready." },
    { label: "Casual",       text: "Hey! Just wanted to check in and see how you're doing. It's been a while since we last caught up, and I thought it'd be nice to hear your voice." },
  ],
  "en-gb": [
    { label: "Podcast",      text: "Welcome back to another episode. Today we're diving deep into something that'll completely change the way you think about voice technology." },
    { label: "Ad Copy",      text: "Introducing Resonix — the voice AI platform that sounds impossibly real. Try it free today and hear the difference." },
    { label: "Audiobook",    text: "The sun had just begun to set over the horizon, casting long golden shadows across the empty street. She stood there, waiting, wondering if he would ever come back." },
    { label: "Announcement", text: "Attention all passengers: Flight 247 to London is now boarding at Gate 12. Please have your boarding pass and identification ready." },
    { label: "Casual",       text: "Hey! Just wanted to check in and see how you're getting on. It's been ages since we last caught up, and I thought it'd be lovely to hear your voice." },
  ],
  "es": [
    { label: "Podcast",      text: "Bienvenidos a otro episodio. Hoy vamos a explorar algo que cambiará completamente tu manera de pensar sobre la tecnología de voz." },
    { label: "Anuncio",      text: "Presentamos Resonix — la plataforma de voz con inteligencia artificial que suena increíblemente real. Pruébala gratis hoy." },
    { label: "Audiolibro",   text: "El sol comenzaba a ocultarse en el horizonte, proyectando largas sombras doradas sobre la calle vacía. Ella estaba allí, esperando, preguntándose si él volvería algún día." },
    { label: "Aviso",        text: "Atención pasajeros: el vuelo 247 con destino a Madrid está embarcando en la puerta 12. Por favor, tengan listos su tarjeta de embarque e identificación." },
    { label: "Casual",       text: "¡Hola! Solo quería saber cómo estás. Ha pasado mucho tiempo desde la última vez que hablamos y pensé que sería bueno escuchar tu voz." },
  ],
  "fr": [
    { label: "Podcast",      text: "Bienvenue dans un nouvel épisode. Aujourd'hui, nous allons explorer quelque chose qui va complètement changer votre façon de penser sur la technologie vocale." },
    { label: "Publicité",    text: "Découvrez Resonix — la plateforme de voix IA qui sonne incroyablement réelle. Essayez-la gratuitement aujourd'hui." },
    { label: "Audiolivre",   text: "Le soleil commençait à se coucher à l'horizon, projetant de longues ombres dorées sur la rue vide. Elle se tenait là, attendant, se demandant s'il reviendrait." },
    { label: "Annonce",      text: "Attention à tous les passagers : le vol 247 à destination de Paris est maintenant à l'embarquement à la porte douze. Veuillez préparer votre carte d'embarquement." },
    { label: "Casual",       text: "Salut ! Je voulais juste prendre de tes nouvelles. Ça fait longtemps qu'on s'est pas parlé et j'ai pensé que ce serait bien d'entendre ta voix." },
  ],
  "hi": [
    { label: "पॉडकास्ट",     text: "एक और एपिसोड में आपका स्वागत है। आज हम कुछ ऐसा खोजने जा रहे हैं जो आवाज़ तकनीक के बारे में आपकी सोच को पूरी तरह बदल देगा।" },
    { label: "विज्ञापन",     text: "वॉक्सेंट्रा प्रस्तुत है — एक एआई वॉयस प्लेटफॉर्म जो अविश्वसनीय रूप से वास्तविक लगता है। आज इसे मुफ्त में आज़माएं और फ़र्क़ सुनें।" },
    { label: "ऑडियोबुक",    text: "सूरज क्षितिज पर डूबने लगा था, खाली सड़क पर लंबी सुनहरी छायाएं बिखेरते हुए। वह वहाँ खड़ी थी, इंतज़ार करते हुए, सोच रही थी कि क्या वह कभी लौटेगा।" },
    { label: "घोषणा",       text: "सभी यात्रियों को सूचित किया जाता है: नई दिल्ली के लिए उड़ान संख्या 247 अब गेट 12 पर बोर्डिंग के लिए तैयार है। कृपया अपना बोर्डिंग पास तैयार रखें।" },
    { label: "अनौपचारिक",   text: "नमस्ते! बस यह जानना चाहता था कि आप कैसे हैं। काफी समय हो गया है बात किए, सोचा आपकी आवाज़ सुनना अच्छा लगेगा।" },
  ],
  "it": [
    { label: "Podcast",      text: "Benvenuti in un altro episodio. Oggi esploreremo qualcosa che cambierà completamente il tuo modo di pensare alla tecnologia vocale." },
    { label: "Pubblicità",   text: "Presentiamo Resonix — la piattaforma di intelligenza artificiale vocale che suona incredibilmente reale. Provalo gratuitamente oggi." },
    { label: "Audiolibro",   text: "Il sole aveva appena iniziato a tramontare all'orizzonte, proiettando lunghe ombre dorate sulla strada deserta. Lei era lì, in attesa, chiedendosi se sarebbe mai tornato." },
    { label: "Annuncio",     text: "Attenzione a tutti i passeggeri: il volo 247 per Roma è ora in imbarco al gate 12. Tenete pronti la carta d'imbarco e il documento d'identità." },
    { label: "Casual",       text: "Ciao! Volevo solo sapere come stai. È passato un po' di tempo dall'ultima volta e pensavo che sarebbe bello sentire la tua voce." },
  ],
  "ja": [
    { label: "ポッドキャスト", text: "また新しいエピソードへようこそ。今日は、音声技術についての考え方を根本から変える内容をお届けします。" },
    { label: "広告",          text: "Resonixをご紹介します — 驚くほどリアルなAI音声プラットフォームです。今日から無料でお試しください。" },
    { label: "朗読",          text: "太陽が地平線に沈みかけ、空っぽの通りに長い金色の影を落としていた。彼女はそこに立ち、待ちながら、彼が戻ってくるかどうかと考えていた。" },
    { label: "アナウンス",    text: "お客様にお知らせいたします。東京行き247便は、ただいまゲート12にて搭乗を開始しております。搭乗券と身分証明書をご用意ください。" },
    { label: "カジュアル",    text: "こんにちは！最近どうですか？久しぶりですね。ちょっと声が聞きたくなって連絡しました。" },
  ],
  "pt": [
    { label: "Podcast",      text: "Bem-vindos a mais um episódio. Hoje vamos explorar algo que vai mudar completamente a sua forma de pensar sobre tecnologia de voz." },
    { label: "Publicidade",  text: "Apresentamos a Resonix — a plataforma de voz com inteligência artificial que soa incrivelmente real. Experimente gratuitamente hoje." },
    { label: "Audiolivro",   text: "O sol começava a se pôr no horizonte, lançando longas sombras douradas pela rua vazia. Ela estava ali, esperando, perguntando-se se ele voltaria algum dia." },
    { label: "Aviso",        text: "Atenção a todos os passageiros: o voo 247 com destino a São Paulo está agora embarcando no portão 12. Por favor, tenham em mãos o cartão de embarque." },
    { label: "Casual",       text: "Oi! Só queria saber como você está. Faz um tempão que não nos falamos e pensei que seria bom ouvir sua voz." },
  ],
  "zh": [
    { label: "播客",         text: "欢迎回到新一期节目。今天我们将深入探讨一些会彻底改变你对语音技术看法的内容。" },
    { label: "广告",         text: "隆重推出 Resonix —— 听起来无比真实的人工智能语音平台。今天免费体验，感受不同。" },
    { label: "有声书",       text: "太阳刚刚开始在地平线上落下，将长长的金色阴影投射在空旷的街道上。她站在那里等待着，心里想着他是否还会回来。" },
    { label: "广播通知",     text: "各位旅客请注意：飞往北京的247次航班现在正在12号登机口登机。请准备好您的登机牌和身份证件。" },
    { label: "日常",         text: "你好！就是想来问问你最近怎么样。好久没联系了，有点想你，想听听你的声音。" },
  ],
}

const MAX_CHARS = 5000
const BAR_HEIGHTS = [30,55,80,60,90,45,75,50,85,40,70,55,95,35,65,80,45,70,55,85,40,75,60,90,50,35,80,65,45,70,55,85,40,75,60,90,50,35,65,80]

// ─── Types ────────────────────────────────────────────────────────────────────

type Voice = typeof ALL_VOICES[number]
type Language = typeof LANGUAGES[number]

interface HistoryEntry {
  id: string
  voiceName: string
  langFlag: string
  textPreview: string
  genTime: string
  url: string
  at: Date
}

// ─── AudioPlayer ─────────────────────────────────────────────────────────────

interface AudioPlayerProps {
  audioUrl: string
  label?: string
  labelColor?: "primary" | "secondary"
  compact?: boolean
  autoPlay?: boolean
  onEnded?: () => void
}

function AudioPlayer({ audioUrl, label, labelColor = "primary", autoPlay = true, onEnded }: AudioPlayerProps) {
  const ref = useRef<HTMLAudioElement>(null)
  const [playing, setPlaying]   = useState(false)
  const [progress, setProgress] = useState(0)
  const [current, setCurrent]   = useState(0)
  const [duration, setDuration] = useState(0)
  const [muted, setMuted]       = useState(false)

  // Auto-play on mount (disabled for streaming clone output to avoid double playback)
  useEffect(() => {
    const a = ref.current
    if (!a || !autoPlay) return
    a.play().then(() => setPlaying(true)).catch(() => {})
  }, [audioUrl, autoPlay])

  useEffect(() => {
    const a = ref.current
    if (!a) return
    const onTime = () => {
      setCurrent(a.currentTime)
      setProgress((a.currentTime / (a.duration || 1)) * 100)
    }
    const onMeta = () => setDuration(a.duration)
    const onEnd  = () => { setPlaying(false); onEnded?.() }
    a.addEventListener("timeupdate", onTime)
    a.addEventListener("loadedmetadata", onMeta)
    a.addEventListener("ended", onEnd)
    return () => {
      a.removeEventListener("timeupdate", onTime)
      a.removeEventListener("loadedmetadata", onMeta)
      a.removeEventListener("ended", onEnd)
    }
  }, [onEnded])

  const toggle = () => {
    if (!ref.current) return
    if (playing) { ref.current.pause(); setPlaying(false) }
    else          { ref.current.play();  setPlaying(true)  }
  }

  const skip = (s: number) => {
    if (ref.current) ref.current.currentTime = Math.max(0, Math.min(duration, current + s))
  }

  const seek = (e: React.MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    const pct = (e.clientX - r.left) / r.width
    if (ref.current) { ref.current.currentTime = pct * duration; setProgress(pct * 100) }
  }

  const labelClass = labelColor === "primary"
    ? "bg-primary/15 text-primary border-primary/30"
    : "bg-secondary/15 text-secondary border-secondary/30"

  return (
    <div className="glass rounded-2xl p-5 space-y-4">
      <audio ref={ref} src={audioUrl} muted={muted} />

      {/* Label row */}
      {label && (
        <div className="flex items-center justify-between">
          <span className={cn("text-xs font-bold px-2.5 py-1 rounded-full border", labelClass)}>
            {label}
          </span>
          <Badge variant="outline" className="text-xs font-mono">WAV</Badge>
        </div>
      )}

      {/* Waveform */}
      <div className="flex items-end gap-[2px] h-10">
        {BAR_HEIGHTS.map((h, i) => {
          const played = (i / BAR_HEIGHTS.length) * 100 <= progress
          return (
            <motion.div
              key={i}
              className={cn(
                "flex-1 rounded-full transition-colors duration-300",
                played
                  ? labelColor === "primary" ? "bg-primary" : "bg-secondary"
                  : "bg-muted"
              )}
              animate={{ height: playing ? `${h}%` : `${h * 0.45}%` }}
              transition={{
                duration: 0.4,
                delay: playing ? (i % 8) * 0.04 : 0,
                ease: "easeInOut",
                repeat: playing ? Infinity : 0,
                repeatType: "reverse",
              }}
              style={{ height: `${h * 0.45}%` }}
            />
          )
        })}
      </div>

      {/* Seek bar */}
      <div
        className="w-full h-1.5 bg-muted rounded-full cursor-pointer group relative"
        onClick={seek}
      >
        <div
          className={cn(
            "h-1.5 rounded-full transition-all",
            labelColor === "primary"
              ? "bg-[image:var(--gradient-primary)]"
              : "bg-secondary"
          )}
          style={{ width: `${progress}%` }}
        />
        <div
          className="absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-white shadow-md opacity-0 group-hover:opacity-100 transition-opacity"
          style={{ left: `calc(${progress}% - 6px)` }}
        />
      </div>

      {/* Controls row */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => skip(-5)}
            className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
            title="Back 5s"
          >
            <SkipBack className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={toggle}
            className={cn(
              "w-9 h-9 rounded-full flex items-center justify-center transition-all shadow-md hover:scale-105 active:scale-95",
              labelColor === "primary"
                ? "bg-[image:var(--gradient-primary)] glow-primary-sm"
                : "bg-secondary shadow-[0_0_10px_rgba(6,182,212,0.3)]"
            )}
          >
            {playing
              ? <Pause className="h-3.5 w-3.5 text-white fill-white" />
              : <Play  className="h-3.5 w-3.5 text-white fill-white ml-0.5" />}
          </button>
          <button
            onClick={() => skip(5)}
            className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
            title="Forward 5s"
          >
            <SkipForward className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={() => setMuted(!muted)}
            className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
          >
            {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
          </button>
        </div>

        <span className="text-xs font-mono text-muted-foreground tabular-nums">
          {formatDuration(current)} / {formatDuration(duration)}
        </span>

        <a href={audioUrl} download="resonix-audio.wav">
          <button className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors" title="Download">
            <Download className="h-3.5 w-3.5" />
          </button>
        </a>
      </div>
    </div>
  )
}

// ─── VoiceGrid ────────────────────────────────────────────────────────────────

interface VoiceGridProps {
  voices: Voice[]
  selected: Voice
  onSelect: (v: Voice) => void
  label?: string
  labelColor?: "primary" | "secondary"
}

function VoiceGrid({ voices, selected, onSelect, label, labelColor = "primary" }: VoiceGridProps) {
  const borderActive = labelColor === "primary"
    ? "border-primary/50 bg-primary/10 shadow-[0_0_12px_rgba(139,92,246,0.15)]"
    : "border-secondary/50 bg-secondary/10 shadow-[0_0_12px_rgba(6,182,212,0.15)]"

  return (
    <div className="space-y-3">
      {label && (
        <div className="flex items-center gap-2">
          <span className={cn(
            "text-xs font-bold px-2.5 py-1 rounded-full border",
            labelColor === "primary"
              ? "bg-primary/15 text-primary border-primary/30"
              : "bg-secondary/15 text-secondary border-secondary/30"
          )}>
            {label}
          </span>
          <span className="text-xs text-muted-foreground">{selected.name}</span>
        </div>
      )}
      <div className="grid grid-cols-2 gap-2 max-h-56 overflow-y-auto px-1 scrollbar-thin">
        {voices.map((v) => (
          <motion.button
            key={v.id}
            onClick={() => onSelect(v)}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            className={cn(
              "flex items-center gap-2.5 p-2.5 rounded-xl border text-left transition-all duration-200",
              selected.id === v.id
                ? borderActive
                : "border-border hover:border-primary/20 bg-muted/20 hover:bg-muted/40"
            )}
          >
            <div className={cn("w-8 h-8 rounded-xl bg-gradient-to-br shrink-0 flex items-center justify-center text-white text-xs font-bold shadow-sm", v.color)}>
              {v.name[0]}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold truncate leading-tight">{v.name}</p>
              <p className="text-[10px] text-muted-foreground leading-tight">
                {v.gender === "F" ? "Female" : "Male"}
                {POCKET_TTS_IDS.has(v.id) && <span className="ml-1 opacity-50">· Kyutai</span>}
              </p>
            </div>
          </motion.button>
        ))}
      </div>
    </div>
  )
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export function PlaygroundContent() {
  const queryClient = useQueryClient()

  // Language & Voice
  const [lang, setLang]         = useState<Language>(LANGUAGES[0])
  const [langOpen, setLangOpen] = useState(false)
  const langRef                 = useRef<HTMLDivElement>(null)

  const filteredVoices = ALL_VOICES.filter((v) => v.lang === lang.code)
  const defaultVoice   = filteredVoices[0] ?? ALL_VOICES[0]

  const [voiceA, setVoiceA] = useState<Voice>(defaultVoice)
  const [voiceB, setVoiceB] = useState<Voice>(filteredVoices[1] ?? filteredVoices[0] ?? ALL_VOICES[1])

  // When language changes, reset voice selections
  useEffect(() => {
    const fv = ALL_VOICES.filter((v) => v.lang === lang.code)
    setVoiceA(fv[0] ?? ALL_VOICES[0])
    setVoiceB(fv[1] ?? fv[0] ?? ALL_VOICES[1])
  }, [lang])

  // Text
  const [text, setText]     = useState("")
  const charPct             = text.length / MAX_CHARS

  // Controls
  const [speed, setSpeed]   = useState([1.0])

  // Compare mode
  const [compareMode, setCompareMode] = useState(false)

  // Generation state
  const [generating, setGenerating]   = useState(false)
  const [audioUrlA, setAudioUrlA]     = useState<string | null>(null)
  const [audioUrlB, setAudioUrlB]     = useState<string | null>(null)
  const [genTime, setGenTime]         = useState<string | null>(null)

  // History
  const [history, setHistory] = useState<HistoryEntry[]>([])

  // ── Tab: generate vs clone ──
  const [activeTab, setActiveTab] = useState<"generate" | "clone">("generate")

  // ── Voice Profile types ──
  type VoiceProfile = { id: string; name: string; createdAt: string; status: string }

  // ── Voice Cloning state ──
  const [cloneText, setCloneText]             = useState("")
  const [cloneGenerating, setCloneGenerating] = useState(false)
  const [cloneAudioUrl, setCloneAudioUrl]     = useState<string | null>(null)
  const [cloneGenTime, setCloneGenTime]       = useState<string | null>(null)

  // ── Saved voice profiles ──
  const { data: cachedProfiles = [], isLoading: profilesLoading } = useVoiceProfiles()
  const [profiles, setProfiles]               = useState<VoiceProfile[]>([])
  const [selectedProfile, setSelectedProfile] = useState<VoiceProfile | null>(null)
  const [showAddVoice, setShowAddVoice]       = useState(false)
  const [newVoiceName, setNewVoiceName]       = useState("")
  const [newVoiceFile, setNewVoiceFile]       = useState<File | null>(null)
  const [savingProfile, setSavingProfile]     = useState(false)
  const addFileRef    = useRef<HTMLInputElement>(null)

  // Sync cached profiles into local state
  useEffect(() => {
    if (cachedProfiles.length > 0 || !profilesLoading) setProfiles(cachedProfiles as VoiceProfile[])
  }, [cachedProfiles, profilesLoading])

  const saveVoiceProfile = useCallback(async () => {
    if (!newVoiceName.trim()) { toast.error("Give your voice a name"); return }
    if (!newVoiceFile)        { toast.error("Upload a reference audio file"); return }
    setSavingProfile(true)
    try {
      const fd = new FormData()
      fd.append("name", newVoiceName.trim())
      fd.append("referenceAudio", newVoiceFile)
      const res  = await fetch("/api/voice-profiles", { method: "POST", body: fd })
      const data = await res.json()
      if (!res.ok) { toast.error(data.error ?? "Failed to save voice"); return }
      toast.success(`Voice "${newVoiceName}" saved!`)
      setProfiles((p) => [{ id: data.id, name: data.name, createdAt: new Date().toISOString(), status: "READY" }, ...p])
      setSelectedProfile({ id: data.id, name: data.name, createdAt: new Date().toISOString(), status: "READY" })
      setShowAddVoice(false)
      setNewVoiceName("")
      setNewVoiceFile(null)
    } catch {
      toast.error("Voice clone engine unavailable.")
    } finally {
      setSavingProfile(false)
    }
  }, [newVoiceName, newVoiceFile])

  const deleteProfile = useCallback(async (id: string) => {
    await fetch(`/api/voice-profiles/${id}`, { method: "DELETE" })
    setProfiles((p) => p.filter((x) => x.id !== id))
    if (selectedProfile?.id === id) setSelectedProfile(null)
    toast.success("Voice profile deleted")
  }, [selectedProfile])

  // ── Streaming clone state ──
  const [cloneStreaming, setCloneStreaming]     = useState(false)
  const [streamSentence, setStreamSentence]    = useState<{done: number, total: number}>({done:0,total:0})
  const audioCtxRef                            = useRef<AudioContext | null>(null)

  // ── Streaming TTS state (Pocket TTS, English voices) ──
  const [ttsStreaming, setTtsStreaming]         = useState(false)
  const [ttsChunksDone, setTtsChunksDone]      = useState(0)
  const [ttsWasStreamed, setTtsWasStreamed]     = useState(false)
  const ttsAudioCtxRef                         = useRef<AudioContext | null>(null)

  /** Build a combined WAV blob from collected 16-bit PCM WAV chunks */
  function buildWavBlob(chunks: Uint8Array[], sampleRate: number): Blob {
    const pcmParts = chunks.map((c) => c.slice(44)) // strip 44-byte WAV header from each
    const totalPcm = pcmParts.reduce((a, b) => a + b.length, 0)
    const buf = new ArrayBuffer(44 + totalPcm)
    const v = new DataView(buf)
    v.setUint32(0, 0x52494646, false)           // "RIFF"
    v.setUint32(4, 36 + totalPcm, true)
    v.setUint32(8, 0x57415645, false)           // "WAVE"
    v.setUint32(12, 0x666d7420, false)          // "fmt "
    v.setUint32(16, 16, true)
    v.setUint16(20, 1, true)                    // PCM
    v.setUint16(22, 1, true)                    // mono
    v.setUint32(24, sampleRate, true)
    v.setUint32(28, sampleRate * 2, true)       // byteRate
    v.setUint16(32, 2, true)                    // blockAlign
    v.setUint16(34, 16, true)                   // bitsPerSample
    v.setUint32(36, 0x64617461, false)          // "data"
    v.setUint32(40, totalPcm, true)
    let off = 44
    for (const p of pcmParts) { new Uint8Array(buf).set(p, off); off += p.length }
    return new Blob([buf], { type: "audio/wav" })
  }

  const doClone = useCallback(async () => {
    if (!cloneText.trim())   { toast.error("Enter text to synthesize"); return }
    if (!selectedProfile)    { toast.error("Select a voice profile first"); return }

    setCloneGenerating(true)
    setCloneStreaming(false)
    setCloneAudioUrl(null)
    setCloneGenTime(null)
    setStreamSentence({ done: 0, total: 0 })

    const t0 = Date.now()

    // Set up Web Audio context for real-time playback
    const AudioCtx = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    const audioCtx = new AudioCtx({ sampleRate: 24000 })
    audioCtxRef.current = audioCtx
    let nextStartTime = audioCtx.currentTime + 0.15   // small initial buffer
    const collectedChunks: Uint8Array[] = []
    const sampleRate = 24000

    try {
      const fd = new FormData()
      fd.append("text", cloneText)
      fd.append("voiceProfileId", selectedProfile.id)

      const res = await fetch("/api/clone/stream", { method: "POST", body: fd })
      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: "Generation failed" }))
        toast.error(err.error ?? "Generation failed")
        return
      }

      const sentenceCount = parseInt(res.headers.get("X-Sentence-Count") ?? "1", 10)
      setStreamSentence({ done: 0, total: sentenceCount })
      setCloneGenerating(false)
      setCloneStreaming(true)

      const reader = res.body!.getReader()
      let pending = new Uint8Array(0)

      const appendBuf = (a: Uint8Array, b: Uint8Array) => {
        const out = new Uint8Array(a.length + b.length)
        out.set(a); out.set(b, a.length)
        return out
      }

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        pending = appendBuf(pending, value)

        // Parse length-prefixed chunks
        while (pending.length >= 4) {
          const chunkLen = new DataView(pending.buffer, pending.byteOffset).getUint32(0, true)
          if (pending.length < 4 + chunkLen) break

          const wavChunk = pending.slice(4, 4 + chunkLen)
          pending = pending.slice(4 + chunkLen)
          collectedChunks.push(wavChunk)

          // Decode WAV chunk and schedule playback
          try {
            const decoded = await audioCtx.decodeAudioData(wavChunk.buffer.slice(
              wavChunk.byteOffset, wavChunk.byteOffset + wavChunk.byteLength
            ))
            const src = audioCtx.createBufferSource()
            src.buffer = decoded
            src.connect(audioCtx.destination)
            const startAt = Math.max(nextStartTime, audioCtx.currentTime + 0.05)
            src.start(startAt)
            nextStartTime = startAt + decoded.duration
          } catch { /* decode error — skip chunk */ }

          setStreamSentence(s => ({ ...s, done: s.done + 1 }))
        }
      }

      // Build combined WAV for replay
      if (collectedChunks.length > 0) {
        const blob = buildWavBlob(collectedChunks, sampleRate)
        setCloneAudioUrl(URL.createObjectURL(blob))
      }
      setCloneGenTime(`${((Date.now() - t0) / 1000).toFixed(1)}s`)
      toast.success(`Done in ${selectedProfile.name}'s voice!`)

    } catch {
      toast.error("Voice clone engine unavailable. Please try again.")
    } finally {
      setCloneGenerating(false)
      setCloneStreaming(false)
    }
  }, [cloneText, selectedProfile])

  // Close language dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (langRef.current && !langRef.current.contains(e.target as Node)) {
        setLangOpen(false)
      }
    }
    document.addEventListener("mousedown", handler)
    return () => document.removeEventListener("mousedown", handler)
  }, [])

  const doGenerate = useCallback(async () => {
    if (!text.trim()) { toast.error("Please enter some text first"); return }

    // ── Stop any currently playing audio before starting new generation ──
    if (ttsAudioCtxRef.current) {
      try { ttsAudioCtxRef.current.close() } catch {}
      ttsAudioCtxRef.current = null
    }
    // Stop any HTML audio elements playing from AudioPlayer
    document.querySelectorAll<HTMLAudioElement>("audio").forEach((a) => {
      a.pause()
      a.currentTime = 0
    })

    setGenerating(true)
    setTtsStreaming(false)
    setTtsChunksDone(0)
    setTtsWasStreamed(false)
    setAudioUrlA(null)
    setAudioUrlB(null)
    setGenTime(null)

    const start = Date.now()

    const buildBlobFromBase64 = async (base64: string) => {
      const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0))
      return URL.createObjectURL(new Blob([bytes], { type: "audio/wav" }))
    }

    try {
      // ── Compare mode: always blocking (two voices simultaneously) ──
      if (compareMode) {
        const [resA, resB] = await Promise.all([
          fetch("/api/tts/generate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ text, voiceId: voiceA.id, speed: speed[0] }),
          }),
          fetch("/api/tts/generate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ text, voiceId: voiceB.id, speed: speed[0] }),
          }),
        ])

        const [dataA, dataB] = await Promise.all([resA.json(), resB.json()])
        if (!resA.ok) throw new Error(dataA.error || "Generation A failed")
        if (!resB.ok) throw new Error(dataB.error || "Generation B failed")

        const elapsed = ((Date.now() - start) / 1000).toFixed(1)
        setGenTime(elapsed)

        const [urlA, urlB] = await Promise.all([buildBlobFromBase64(dataA.audioBase64), buildBlobFromBase64(dataB.audioBase64)])
        setAudioUrlA(urlA)
        setAudioUrlB(urlB)

        const entry: HistoryEntry = {
          id: crypto.randomUUID(),
          voiceName: `${voiceA.name} vs ${voiceB.name}`,
          langFlag: lang.flag,
          textPreview: text.slice(0, 60),
          genTime: `${elapsed}s`,
          url: urlA,
          at: new Date(),
        }
        setHistory((prev) => [entry, ...prev].slice(0, 5))
        toast.success(`Generated both voices in ${elapsed}s`)
        queryClient.invalidateQueries({ queryKey: ["usage"] })

      // ── Single Pocket TTS voice: stream via Pocket TTS ──
      } else if (POCKET_TTS_IDS.has(voiceA.id)) {
        const res = await fetch("/api/tts/stream", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text, voiceId: voiceA.id, speed: speed[0] }),
        })
        if (!res.ok) {
          const err = await res.json().catch(() => ({ error: "Generation failed" }))
          throw new Error(err.error ?? "Generation failed")
        }

        const sampleRate = parseInt(res.headers.get("X-Sample-Rate") ?? "24000", 10)
        const AudioCtx = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
        const audioCtx = new AudioCtx({ sampleRate })
        ttsAudioCtxRef.current = audioCtx
        let nextStartTime = audioCtx.currentTime + 0.15
        const collectedChunks: Uint8Array[] = []

        setGenerating(false)
        setTtsStreaming(true)

        const reader = res.body!.getReader()
        let pending = new Uint8Array(0)
        const appendBuf = (a: Uint8Array, b: Uint8Array) => {
          const out = new Uint8Array(a.length + b.length); out.set(a); out.set(b, a.length); return out
        }

        while (true) {
          const { done, value } = await reader.read()
          if (done) break
          pending = appendBuf(pending, value)

          while (pending.length >= 4) {
            const chunkLen = new DataView(pending.buffer, pending.byteOffset).getUint32(0, true)
            if (pending.length < 4 + chunkLen) break
            const wavChunk = pending.slice(4, 4 + chunkLen)
            pending = pending.slice(4 + chunkLen)
            collectedChunks.push(wavChunk)

            try {
              const decoded = await audioCtx.decodeAudioData(
                wavChunk.buffer.slice(wavChunk.byteOffset, wavChunk.byteOffset + wavChunk.byteLength)
              )
              const src = audioCtx.createBufferSource()
              src.buffer = decoded
              src.connect(audioCtx.destination)
              const startAt = Math.max(nextStartTime, audioCtx.currentTime + 0.05)
              src.start(startAt)
              nextStartTime = startAt + decoded.duration
            } catch { /* skip bad chunk */ }

            setTtsChunksDone(n => n + 1)
          }
        }

        if (collectedChunks.length > 0) {
          const blob = buildWavBlob(collectedChunks, sampleRate)
          const url = URL.createObjectURL(blob)
          setTtsWasStreamed(true)
          setAudioUrlA(url)
          const elapsed = ((Date.now() - start) / 1000).toFixed(1)
          setGenTime(elapsed)
          const entry: HistoryEntry = {
            id: crypto.randomUUID(),
            voiceName: voiceA.name,
            langFlag: lang.flag,
            textPreview: text.slice(0, 60),
            genTime: `${elapsed}s`,
            url,
            at: new Date(),
          }
          setHistory((prev) => [entry, ...prev].slice(0, 5))
          toast.success(`Done in ${((Date.now() - start) / 1000).toFixed(1)}s`)
        }

      // ── Single Kokoro voice: same streaming playback as Pocket TTS ──
      // Backend converts Kokoro PCM → length-prefixed WAV chunks (same wire format)
      } else {
        const res = await fetch("/api/tts/stream", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text, voiceId: voiceA.id, speed: speed[0] }),
        })
        if (!res.ok) {
          const err = await res.json().catch(() => ({ error: "Generation failed" }))
          throw new Error(err.error ?? "Generation failed")
        }

        const sampleRate = parseInt(res.headers.get("X-Sample-Rate") ?? "24000", 10)
        const AudioCtx = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
        const audioCtx = new AudioCtx({ sampleRate })
        ttsAudioCtxRef.current = audioCtx
        let nextStartTime = audioCtx.currentTime + 0.15
        const collectedChunks: Uint8Array[] = []

        setGenerating(false)
        setTtsStreaming(true)

        const reader = res.body!.getReader()
        let pending = new Uint8Array(0)
        const appendBuf = (a: Uint8Array, b: Uint8Array) => {
          const out = new Uint8Array(a.length + b.length); out.set(a); out.set(b, a.length); return out
        }

        while (true) {
          const { done, value } = await reader.read()
          if (done) break
          pending = appendBuf(pending, value)

          while (pending.length >= 4) {
            const chunkLen = new DataView(pending.buffer, pending.byteOffset).getUint32(0, true)
            if (pending.length < 4 + chunkLen) break
            const wavChunk = pending.slice(4, 4 + chunkLen)
            collectedChunks.push(wavChunk)

            try {
              const ab = wavChunk.buffer.slice(wavChunk.byteOffset, wavChunk.byteOffset + wavChunk.byteLength)
              const decoded = await audioCtx.decodeAudioData(ab)
              const src = audioCtx.createBufferSource()
              src.buffer = decoded
              src.connect(audioCtx.destination)
              const startAt = Math.max(nextStartTime, audioCtx.currentTime + 0.05)
              src.start(startAt)
              nextStartTime = startAt + decoded.duration
            } catch { /* skip decode error */ }

            setTtsChunksDone((n) => n + 1)
            pending = pending.slice(4 + chunkLen)
          }
        }

        if (collectedChunks.length > 0) {
          const blob = buildWavBlob(collectedChunks, sampleRate)
          const url = URL.createObjectURL(blob)
          setTtsWasStreamed(true)
          setAudioUrlA(url)
          const elapsed = ((Date.now() - start) / 1000).toFixed(1)
          setGenTime(elapsed)
          const entry: HistoryEntry = {
            id: crypto.randomUUID(),
            voiceName: voiceA.name,
            langFlag: lang.flag,
            textPreview: text.slice(0, 60),
            genTime: `${elapsed}s`,
            url,
            at: new Date(),
          }
          setHistory((prev) => [entry, ...prev].slice(0, 5))
          toast.success(`Done in ${((Date.now() - start) / 1000).toFixed(1)}s`)
        }
        queryClient.invalidateQueries({ queryKey: ["usage"] })
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Generation failed")
    } finally {
      setGenerating(false)
      setTtsStreaming(false)
    }
  }, [text, voiceA, voiceB, speed, compareMode, lang, queryClient])

  const replayHistory = (entry: HistoryEntry) => {
    setAudioUrlA(entry.url)
    setAudioUrlB(null)
  }

  const hasAudio = audioUrlA !== null

  return (
    <div className="space-y-6 pb-6">
      {/* ── Header ── */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display font-bold text-2xl tracking-tight">
            Playground
          </h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            Experiment with voices, compare outputs, and perfect your audio
          </p>
        </div>
        <div className="flex items-center gap-2">
          <motion.button
            onClick={() => {
              setCompareMode((p) => !p)
              setAudioUrlA(null)
              setAudioUrlB(null)
              setGenTime(null)
            }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            className={cn(
              "flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium border transition-all duration-200",
              compareMode
                ? "bg-primary/15 border-primary/40 text-primary shadow-[0_0_12px_rgba(139,92,246,0.2)]"
                : "bg-muted/40 border-border text-muted-foreground hover:text-foreground hover:border-primary/30"
            )}
          >
            <Columns2 className="h-4 w-4" />
            Compare A/B
            {compareMode && (
              <span className="ml-0.5 h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
            )}
          </motion.button>
          <Badge variant="secondary" className="gap-1.5">
            <Sparkles className="h-3 w-3" />
            Playground
          </Badge>
        </div>
      </div>

      {/* ── Tab Bar ── */}
      <div className="flex items-center gap-1 p-1 rounded-xl bg-muted/40 border border-border w-fit">
        {(["generate", "clone"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200",
              activeTab === tab
                ? "bg-background border border-border shadow-sm text-foreground"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {tab === "generate" ? <Sparkles className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
            {tab === "generate" ? "Text to Speech" : "Voice Clone"}
            {tab === "clone" && (
              <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-primary/15 text-primary border border-primary/20 font-semibold leading-none">
                NEW
              </span>
            )}
          </button>
        ))}
      </div>

      {/* ── Main Grid ── */}
      <div className={cn("grid grid-cols-1 lg:grid-cols-5 gap-5", activeTab !== "generate" && "hidden")}>
        {/* ── LEFT: Text + Templates + Generate ── */}
        <div className="lg:col-span-3 space-y-4">

          {/* Language Selector */}
          <div className="glass rounded-2xl p-4 relative z-20" ref={langRef}>
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2.5 block">
              Language
            </label>
            <div className="relative">
              <button
                onClick={() => setLangOpen((p) => !p)}
                className="w-full flex items-center justify-between px-4 py-2.5 rounded-xl bg-muted/40 border border-border hover:border-primary/30 text-sm font-medium transition-all duration-200 focus:outline-none focus:border-primary/50"
              >
                <span className="flex items-center gap-2.5">
                  <span className="text-lg leading-none">{lang.flag}</span>
                  <span>{lang.label}</span>
                </span>
                <ChevronDown className={cn("h-4 w-4 text-muted-foreground transition-transform duration-200", langOpen && "rotate-180")} />
              </button>

              <AnimatePresence>
                {langOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -6, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0,  scale: 1 }}
                    exit={{ opacity: 0, y: -6, scale: 0.97 }}
                    transition={{ duration: 0.15, ease: "easeOut" }}
                    className="absolute z-50 top-full mt-1.5 w-full bg-card rounded-xl border border-border overflow-hidden shadow-xl"
                  >
                    {LANGUAGES.map((l) => (
                      <button
                        key={l.code}
                        onClick={() => { setLang(l); setLangOpen(false) }}
                        className={cn(
                          "w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-colors duration-150 text-left",
                          l.code === lang.code
                            ? "bg-primary/15 text-primary font-medium"
                            : "text-foreground hover:bg-muted/60"
                        )}
                      >
                        <span className="text-base leading-none">{l.flag}</span>
                        <span>{l.label}</span>
                        {l.code === lang.code && (
                          <span className="ml-auto h-1.5 w-1.5 rounded-full bg-primary" />
                        )}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Templates */}
          <div className="glass rounded-2xl p-4 space-y-3">
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Quick Templates
            </label>
            <div className="flex flex-wrap gap-2">
              {(TEMPLATES_BY_LANG[lang.code] ?? TEMPLATES_BY_LANG["en-us"]).map((t) => (
                <motion.button
                  key={t.label}
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => setText(t.text)}
                  className={cn(
                    "px-3 py-1.5 rounded-lg text-xs font-medium border transition-all duration-200",
                    text === t.text
                      ? "bg-primary/15 border-primary/40 text-primary"
                      : "border-border text-muted-foreground hover:border-primary/25 hover:text-foreground hover:bg-muted/40"
                  )}
                >
                  {t.label}
                </motion.button>
              ))}
            </div>
          </div>

          {/* Text area */}
          <div className="glass text-input-container rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">Your Text</label>
              <span
                className={cn(
                  "text-xs font-mono tabular-nums transition-colors",
                  charPct > 0.9
                    ? "text-destructive font-semibold"
                    : charPct > 0.75
                    ? "text-amber-500"
                    : "text-muted-foreground"
                )}
              >
                {text.length.toLocaleString()} / {MAX_CHARS.toLocaleString()}
              </span>
            </div>

            {/* Char progress bar */}
            <div className="w-full h-0.5 bg-muted rounded-full overflow-hidden">
              <div
                className={cn(
                  "h-full rounded-full transition-all duration-300",
                  charPct > 0.9 ? "bg-destructive" : charPct > 0.75 ? "bg-amber-500" : "bg-primary/40"
                )}
                style={{ width: `${charPct * 100}%` }}
              />
            </div>

            <textarea
              value={text}
              onChange={(e) => setText(e.target.value.slice(0, MAX_CHARS))}
              placeholder="Type or paste your script here. Resonix will make it sound extraordinary..."
              className="w-full min-h-48 resize-none bg-transparent border-0 outline-none text-foreground placeholder:text-muted-foreground/40 text-base leading-relaxed"
            />
          </div>

          {/* Streaming TTS progress */}
          <AnimatePresence>
            {ttsStreaming && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="flex items-center gap-3 px-4 py-2.5 rounded-xl bg-primary/8 border border-primary/20"
              >
                <div className="flex gap-0.5 items-end h-4">
                  {[0,1,2,3].map(i => (
                    <div key={i} className="w-1 bg-primary rounded-full wave-bar"
                      style={{ animationDelay: `${i * 0.15}s`, height: "100%" }} />
                  ))}
                </div>
                <span className="text-xs font-medium text-primary flex-1">
                  Streaming audio… {ttsChunksDone > 0 ? `(${ttsChunksDone} chunks)` : ""}
                </span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Generate button */}
          <div className="flex items-center gap-3">
            <Button
              size="lg"
              className="flex-1 h-14 text-base glow-primary"
              loading={generating}
              disabled={generating || ttsStreaming}
              onClick={doGenerate}
            >
              {generating
                ? "Generating..."
                : ttsStreaming
                ? "Streaming audio…"
                : compareMode
                ? <><Zap className="h-5 w-5 mr-2" />Generate Both</>
                : <><Sparkles className="h-5 w-5 mr-2" />Generate Voice</>
              }
            </Button>

            <AnimatePresence>
              {genTime && !generating && !ttsStreaming && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8, x: -8 }}
                  animate={{ opacity: 1, scale: 1, x: 0 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ type: "spring", stiffness: 400, damping: 28 }}
                >
                  <Badge
                    variant="success"
                    className="h-8 px-3 gap-1.5 text-xs font-medium whitespace-nowrap"
                  >
                    <Zap className="h-3 w-3" />
                    {genTime}s
                  </Badge>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* ── RIGHT: Voice Picker + Speed ── */}
        <div className="lg:col-span-2 space-y-4">
          <div className="glass rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold">Voice</h3>
              <Badge variant="outline" className="text-xs">
                {filteredVoices.length} available
              </Badge>
            </div>

            {compareMode ? (
              <div className="space-y-5">
                <VoiceGrid
                  voices={filteredVoices}
                  selected={voiceA}
                  onSelect={setVoiceA}
                  label="Voice A"
                  labelColor="primary"
                />
                <div className="h-px bg-border" />
                <VoiceGrid
                  voices={filteredVoices}
                  selected={voiceB}
                  onSelect={setVoiceB}
                  label="Voice B"
                  labelColor="secondary"
                />
              </div>
            ) : (
              <VoiceGrid
                voices={filteredVoices}
                selected={voiceA}
                onSelect={setVoiceA}
              />
            )}
          </div>

          {/* Speed Control */}
          <div className="glass rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold">Controls</h3>
              <Badge variant="outline" className="text-xs font-mono">WAV · 24kHz</Badge>
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="text-xs text-muted-foreground">Speed</label>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono tabular-nums text-foreground">{speed[0].toFixed(1)}x</span>
                  {speed[0] !== 1.0 && (
                    <button
                      onClick={() => setSpeed([1.0])}
                      className="text-[10px] text-muted-foreground hover:text-foreground transition-colors"
                      title="Reset"
                    >
                      <RotateCcw className="h-3 w-3" />
                    </button>
                  )}
                </div>
              </div>
              <Slider
                value={speed}
                onValueChange={setSpeed}
                min={0.5}
                max={2.0}
                step={0.1}
              />
              <div className="relative h-4 text-[10px] text-muted-foreground/60">
                <span className="absolute left-0">0.5×</span>
                <span className="absolute right-0">2.0×</span>
              </div>
            </div>
          </div>

          {/* Session History */}
          {history.length > 0 && (
            <div className="glass rounded-2xl p-5 space-y-3">
              <div className="flex items-center gap-2">
                <Clock className="h-3.5 w-3.5 text-muted-foreground" />
                <h3 className="text-sm font-semibold">Session History</h3>
                <span className="text-xs text-muted-foreground ml-auto">{history.length}/5</span>
              </div>
              <div className="space-y-2">
                {history.map((entry) => (
                  <motion.div
                    key={entry.id}
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center gap-2.5 p-2.5 rounded-xl bg-muted/30 border border-border/50 hover:border-border transition-colors group"
                  >
                    <button
                      onClick={() => replayHistory(entry)}
                      className="w-7 h-7 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center text-primary hover:bg-primary/20 transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                      title="Replay"
                      aria-label="Replay generation"
                    >
                      <Play className="h-2.5 w-2.5 fill-current ml-0.5" />
                    </button>
                    <div className="flex-1 min-w-0">
                      <p className="text-[11px] text-foreground font-medium truncate leading-tight">
                        {entry.textPreview}{entry.textPreview.length === 60 ? "…" : ""}
                      </p>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span className="text-[10px] text-muted-foreground">{entry.langFlag}</span>
                        <span className="text-[10px] text-muted-foreground truncate">{entry.voiceName}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <Badge variant="outline" className="text-[10px] py-0 px-1.5 h-4">
                        {entry.genTime}
                      </Badge>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── Audio Players (TTS generate tab only) ── */}
      <AnimatePresence>
        {hasAudio && activeTab === "generate" && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ type: "spring", stiffness: 300, damping: 28 }}
          >
            {compareMode && audioUrlA && audioUrlB ? (
              /* Compare: side by side */
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Columns2 className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-semibold">A/B Comparison</span>
                  <span className="text-xs text-muted-foreground">
                    — {voiceA.name} vs {voiceB.name}
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <AudioPlayer
                    audioUrl={audioUrlA}
                    label={`Voice A · ${voiceA.name}`}
                    labelColor="primary"
                  />
                  <AudioPlayer
                    audioUrl={audioUrlB}
                    label={`Voice B · ${voiceB.name}`}
                    labelColor="secondary"
                  />
                </div>
              </div>
            ) : audioUrlA ? (
              /* Normal mode */
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full bg-gradient-to-br from-primary/30 to-secondary/20 border border-primary/30 flex items-center justify-center">
                    <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                  </div>
                  <span className="text-sm font-semibold">Output</span>
                  <span className="text-xs text-muted-foreground">— {voiceA.name} · {lang.flag} {lang.label}</span>
                </div>
                <AudioPlayer
                  audioUrl={audioUrlA}
                  labelColor="primary"
                  autoPlay={!ttsWasStreamed}
                />
              </div>
            ) : null}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Voice Clone Tab ── */}
      {activeTab === "clone" && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="grid grid-cols-1 lg:grid-cols-5 gap-5"
        >
          {/* Left: inputs */}
          <div className="lg:col-span-3 space-y-4">
            {/* Hidden file inputs */}
            <input ref={addFileRef} type="file" accept="audio/*" className="hidden"
              onChange={(e) => { const f = e.target.files?.[0]; if (f) setNewVoiceFile(f); e.target.value = "" }} />

            {/* ── Saved Voice Profiles ── */}
            <div className="glass rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Your Voice Profiles
                </label>
                <button
                  onClick={() => setShowAddVoice((p) => !p)}
                  className="flex items-center gap-1.5 text-xs font-medium text-primary hover:text-primary/80 transition-colors"
                >
                  <Upload className="h-3 w-3" />
                  {showAddVoice ? "Cancel" : "Add Voice"}
                </button>
              </div>

              {/* Add voice form */}
              <AnimatePresence>
                {showAddVoice && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="pt-2 space-y-3 border-t border-border/50">
                      <p className="text-xs text-muted-foreground">
                        Upload <strong className="text-foreground">10–15 seconds</strong> of clean speech — name it, save it once, use it forever.
                      </p>
                      <input
                        type="text"
                        value={newVoiceName}
                        onChange={(e) => setNewVoiceName(e.target.value.slice(0, 50))}
                        placeholder="Give this voice a name (e.g. My Voice, CEO, Sarah)"
                        className="w-full px-3 py-2 rounded-lg bg-muted/40 border border-border text-sm placeholder:text-muted-foreground/50 focus:outline-none focus:border-primary/40"
                      />
                      {newVoiceFile ? (
                        <div className="flex items-center gap-2.5 px-3 py-2 rounded-lg bg-primary/8 border border-primary/20">
                          <Volume2 className="h-4 w-4 text-primary shrink-0" />
                          <span className="text-xs truncate flex-1">{newVoiceFile.name}</span>
                          <button onClick={() => setNewVoiceFile(null)} className="text-muted-foreground hover:text-foreground">
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => addFileRef.current?.click()}
                          onDragOver={(e) => e.preventDefault()}
                          onDrop={(e) => {
                            e.preventDefault()
                            const f = e.dataTransfer.files[0]
                            if (f?.type.startsWith("audio/")) setNewVoiceFile(f)
                            else toast.error("Drop an audio file")
                          }}
                          className="w-full flex items-center justify-center gap-2 px-3 py-3 rounded-lg border-2 border-dashed border-border hover:border-primary/40 text-xs text-muted-foreground hover:text-foreground transition-all group"
                        >
                          <Upload className="h-3.5 w-3.5 group-hover:text-primary" />
                          Click or drop audio file (WAV, MP3, M4A)
                        </button>
                      )}
                      <button
                        onClick={saveVoiceProfile}
                        disabled={savingProfile || !newVoiceName.trim() || !newVoiceFile}
                        className={cn(
                          "w-full flex items-center justify-center gap-2 h-9 rounded-lg text-sm font-semibold transition-all",
                          savingProfile || !newVoiceName.trim() || !newVoiceFile
                            ? "bg-muted text-muted-foreground cursor-not-allowed"
                            : "bg-primary text-white hover:bg-primary/90"
                        )}
                      >
                        {savingProfile ? (
                          <><div className="h-3.5 w-3.5 rounded-full border-2 border-white/30 border-t-white animate-spin" />Saving…</>
                        ) : (
                          <><Mic className="h-3.5 w-3.5" />Save Voice Profile</>
                        )}
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Profile list */}
              {profilesLoading ? (
                <div className="flex items-center justify-center py-6 text-muted-foreground text-xs">
                  <div className="h-4 w-4 rounded-full border-2 border-border border-t-primary animate-spin mr-2" />
                  Loading voices…
                </div>
              ) : profiles.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-8 text-center text-muted-foreground">
                  <Mic className="h-8 w-8 mb-2 opacity-20" />
                  <p className="text-sm">No saved voices yet</p>
                  <p className="text-xs mt-1">Click &quot;Add Voice&quot; to save your first voice profile</p>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  {profiles.map((p) => (
                    <motion.div
                      key={p.id}
                      role="button"
                      tabIndex={0}
                      aria-label={`Select voice profile ${p.name}`}
                      whileHover={{ scale: 1.02 }}
                      onClick={() => setSelectedProfile(selectedProfile?.id === p.id ? null : p)}
                      onKeyDown={(e: React.KeyboardEvent) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setSelectedProfile(selectedProfile?.id === p.id ? null : p) } }}
                      className={cn(
                        "group relative flex items-center gap-2.5 p-2.5 rounded-xl border cursor-pointer transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                        selectedProfile?.id === p.id
                          ? "border-primary/50 bg-primary/10 shadow-[0_0_12px_rgba(139,92,246,0.15)]"
                          : "border-border bg-muted/20 hover:border-primary/20 hover:bg-muted/40"
                      )}
                    >
                      <div className={cn(
                        "w-9 h-9 rounded-xl flex items-center justify-center shrink-0 text-white text-sm font-bold",
                        "bg-gradient-to-br from-primary to-violet-600"
                      )}>
                        {p.name[0].toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold truncate">{p.name}</p>
                        <p className="text-[10px] text-muted-foreground leading-tight">Ready</p>
                      </div>
                      <button
                        onClick={(e) => { e.stopPropagation(); deleteProfile(p.id) }}
                        className="p-1 rounded-lg text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 hover:opacity-100 transition-all"
                        title="Delete"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>

            {/* Text to synthesize */}
            <div className="glass text-input-container rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  {selectedProfile ? `Speaking as: ${selectedProfile.name}` : "Text to Synthesize"}
                </label>
                <span className={cn(
                  "text-[11px] tabular-nums font-mono transition-colors",
                  cloneText.length > 1800 ? "text-destructive" : "text-muted-foreground"
                )}>
                  {cloneText.length}/2000
                </span>
              </div>
              <textarea
                value={cloneText}
                onChange={(e) => setCloneText(e.target.value.slice(0, 2000))}
                placeholder={selectedProfile ? `Type what you want ${selectedProfile.name} to say… Use tags like [laugh] or [sigh] for natural expressions.` : "Select a voice profile above, then type here…"}
                rows={6}
                className="w-full resize-none bg-transparent text-sm leading-relaxed placeholder:text-muted-foreground/50"
              />
            </div>

            {/* Streaming progress */}
            <AnimatePresence>
              {cloneStreaming && (
                <motion.div
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="flex items-center gap-3 px-4 py-2.5 rounded-xl bg-primary/8 border border-primary/20"
                >
                  <div className="flex gap-0.5 items-end h-4">
                    {[0,1,2,3].map(i => (
                      <div key={i} className="w-1 bg-primary rounded-full wave-bar"
                        style={{ animationDelay: `${i * 0.15}s`, height: "100%" }} />
                    ))}
                  </div>
                  <span className="text-xs font-medium text-primary flex-1">
                    Playing sentence {streamSentence.done} of {streamSentence.total}…
                  </span>
                  <span className="text-[10px] text-muted-foreground font-mono">
                    {streamSentence.done}/{streamSentence.total}
                  </span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Generate button */}
            <motion.button
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              onClick={doClone}
              disabled={cloneGenerating || cloneStreaming || !cloneText.trim() || !selectedProfile}
              className={cn(
                "w-full flex items-center justify-center gap-2.5 h-12 rounded-xl font-semibold text-sm transition-all duration-200",
                cloneGenerating || cloneStreaming || !cloneText.trim() || !selectedProfile
                  ? "bg-muted text-muted-foreground cursor-not-allowed"
                  : "bg-gradient-to-r from-primary to-violet-500 text-white shadow-lg shadow-primary/25 hover:shadow-primary/40"
              )}
            >
              {cloneGenerating ? (
                <>
                  <div className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                  Preparing…
                </>
              ) : cloneStreaming ? (
                <>
                  <div className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                  Streaming audio…
                </>
              ) : (
                <>
                  <Mic className="h-4 w-4" />
                  {selectedProfile ? `Generate in ${selectedProfile.name}'s Voice` : "Select a Voice Profile"}
                </>
              )}
            </motion.button>
          </div>

          {/* Right: tags + audio output */}
          <div className="lg:col-span-2 space-y-4">
            {/* Expression Tags */}
            <div className="glass rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold">Expression Tags</h3>
                <Badge variant="outline" className="text-[10px]">WAV · 24kHz</Badge>
              </div>
              <p className="text-[11px] text-muted-foreground leading-relaxed">
                Insert tags anywhere in your text to shape tone, emotion, or add natural sounds.
              </p>

              {/* Emotions */}
              <div className="space-y-1.5">
                <p className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground/60">Emotions</p>
                <div className="flex flex-wrap gap-1.5">
                  {["[happy]", "[angry]", "[fear]", "[surprised]", "[dramatic]", "[sarcastic]", "[whispering]", "[crying]"].map((tag) => (
                    <button
                      key={tag}
                      onClick={() => setCloneText((t) => t + (t.endsWith(" ") || t === "" ? "" : " ") + tag + " ")}
                      className="px-2 py-1 rounded-lg text-[11px] font-mono border border-violet-500/30 bg-violet-500/5 hover:bg-violet-500/15 hover:border-violet-500/50 hover:text-violet-400 transition-all duration-150"
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>

              {/* Sounds */}
              <div className="space-y-1.5">
                <p className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground/60">Sounds</p>
                <div className="flex flex-wrap gap-1.5">
                  {["[laugh]", "[chuckle]", "[sigh]", "[gasp]", "[cough]", "[clear throat]", "[sniff]", "[groan]", "[shush]"].map((tag) => (
                    <button
                      key={tag}
                      onClick={() => setCloneText((t) => t + (t.endsWith(" ") || t === "" ? "" : " ") + tag + " ")}
                      className="px-2 py-1 rounded-lg text-[11px] font-mono border border-border bg-muted/30 hover:bg-primary/10 hover:border-primary/30 hover:text-primary transition-all duration-150"
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>

              {/* Style */}
              <div className="space-y-1.5">
                <p className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground/60">Style</p>
                <div className="flex flex-wrap gap-1.5">
                  {["[narration]", "[advertisement]"].map((tag) => (
                    <button
                      key={tag}
                      onClick={() => setCloneText((t) => t + (t.endsWith(" ") || t === "" ? "" : " ") + tag + " ")}
                      className="px-2 py-1 rounded-lg text-[11px] font-mono border border-sky-500/30 bg-sky-500/5 hover:bg-sky-500/15 hover:border-sky-500/50 hover:text-sky-400 transition-all duration-150"
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>

              <p className="text-[10px] text-muted-foreground/60 leading-relaxed">
                Example: <span className="font-mono">[happy] Great to hear from you [chuckle], let me check that.</span>
              </p>
            </div>

            {/* Cloned audio output */}
            <AnimatePresence>
              {cloneAudioUrl && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="space-y-2"
                >
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded-full bg-gradient-to-br from-primary/30 to-violet-500/20 border border-primary/30 flex items-center justify-center">
                      <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                    </div>
                    <span className="text-sm font-semibold">Cloned Output</span>
                    {cloneGenTime && (
                      <Badge variant="outline" className="text-[10px] ml-auto gap-1">
                        <Zap className="h-2.5 w-2.5" />
                        {cloneGenTime}
                      </Badge>
                    )}
                  </div>
                  <AudioPlayer audioUrl={cloneAudioUrl} labelColor="primary" autoPlay={false} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      )}
    </div>
  )
}
