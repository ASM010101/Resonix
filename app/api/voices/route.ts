export const dynamic = "force-dynamic"

import { NextResponse } from "next/server"
import { modelHeaders } from "@/lib/model-client"

export interface VoiceInfo {
  id: string
  name: string
  language: string
  languageLabel: string
  gender: string
  modelId: string
  tags: string[]
}

// Mapping from two-char prefix to language label
const LANG_MAP: Record<string, string> = {
  af: "en-US",
  am: "en-US",
  bf: "en-GB",
  bm: "en-GB",
  ef: "es",
  em: "es",
  ff: "fr",
  fm: "fr",
  hf: "hi",
  hm: "hi",
  if: "it",
  im: "it",
  jf: "ja",
  jm: "ja",
  pf: "pt",
  pm: "pt",
  zf: "zh",
  zm: "zh",
}

// Friendly language display names
const LANG_DISPLAY: Record<string, string> = {
  "en-US": "American English",
  "en-GB": "British English",
  es: "Spanish",
  fr: "French",
  hi: "Hindi",
  it: "Italian",
  ja: "Japanese",
  pt: "Portuguese",
  zh: "Chinese",
}

// Default tags per language
const LANG_TAGS: Record<string, string[]> = {
  "en-US": ["american", "english"],
  "en-GB": ["british", "english"],
  es: ["spanish"],
  fr: ["french"],
  hi: ["hindi"],
  it: ["italian"],
  ja: ["japanese"],
  pt: ["portuguese"],
  zh: ["chinese"],
}

function voiceIdToInfo(id: string): VoiceInfo {
  const prefix = id.slice(0, 2).toLowerCase()
  const genderChar = prefix[1] // 'f' or 'm'
  const gender = genderChar === "f" ? "female" : "male"
  const language = LANG_MAP[prefix] ?? "en-US"

  // Strip prefix (e.g. "af_", "bm_") and optional "v0_" segment, then capitalize
  let rawName = id.slice(3) // drop "xx_"
  rawName = rawName.replace(/^v\d+_/, "") // drop leading "v0_" / "v1_" etc.
  const displayName = rawName.charAt(0).toUpperCase() + rawName.slice(1)

  const tags: string[] = [...(LANG_TAGS[language] ?? []), gender]

  return {
    id,
    name: displayName,
    language,
    languageLabel: LANG_DISPLAY[language] ?? language,
    gender,
    modelId: "kokoro",
    tags,
  }
}

// Hardcoded fallback list using all 53 known valid Kokoro voice IDs
const FALLBACK_VOICE_IDS = [
  // American English — Female
  "af_heart", "af_bella", "af_nova", "af_sarah", "af_aoede", "af_jadzia",
  "af_jessica", "af_kore", "af_nicole", "af_river", "af_sky",
  // American English — Male
  "am_michael", "am_echo", "am_liam", "am_adam", "am_eric",
  "am_fenrir", "am_onyx", "am_puck", "am_santa",
  // British English — Female
  "bf_emma", "bf_alice", "bf_lily",
  // British English — Male
  "bm_george", "bm_daniel", "bm_fable", "bm_lewis",
  // Spanish
  "ef_dora", "em_alex", "em_santa",
  // French
  "ff_siwis",
  // Hindi
  "hf_alpha", "hf_beta", "hm_omega", "hm_psi",
  // Italian
  "if_sara", "im_nicola",
  // Japanese
  "jf_alpha", "jf_gongitsune", "jf_nezumi", "jf_tebukuro", "jm_kumo",
  // Portuguese
  "pf_dora", "pm_alex", "pm_santa",
  // Chinese
  "zf_xiaobei", "zf_xiaoni", "zf_xiaoxiao", "zf_xiaoyi",
  "zm_yunjian", "zm_yunxi", "zm_yunxia", "zm_yunyang",
]

export async function GET() {
  const baseUrl = process.env.MODEL_SERVER_URL || "http://localhost:8880"

  try {
    const res = await fetch(`${baseUrl}/v1/audio/voices`, {
      headers: modelHeaders({ Accept: "application/json" }),
      // Fail fast if the local server is unavailable
      signal: AbortSignal.timeout(3000),
    })

    if (!res.ok) throw new Error(`Kokoro returned ${res.status}`)

    // Kokoro returns either { voices: string[] } or string[]
    const data = await res.json()
    const rawIds: string[] = Array.isArray(data)
      ? data
      : Array.isArray(data?.voices)
      ? data.voices
      : []

    if (rawIds.length === 0) throw new Error("Empty voice list from Kokoro")

    const voices: VoiceInfo[] = rawIds.map(voiceIdToInfo)
    return NextResponse.json({ voices })
  } catch {
    // Kokoro unreachable or returned bad data — use fallback
    const voices: VoiceInfo[] = FALLBACK_VOICE_IDS.map(voiceIdToInfo)
    return NextResponse.json({ voices })
  }
}
