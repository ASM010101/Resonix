import type { Metadata } from "next"
import { VoiceStudio } from "@/components/dashboard/voice-studio"

export const metadata: Metadata = { title: "Voice Studio" }

export default function StudioPage() {
  return <VoiceStudio />
}
