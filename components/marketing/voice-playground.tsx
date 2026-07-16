"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export function VoicePlayground() {
  return (
    <section id="playground" className="relative bg-[#0a1928] text-[#dfefff] border-t border-[#112941] overflow-hidden font-instrument">
      {/* Background radial highlight */}
      <div className="absolute inset-0 opacity-[0.21] pointer-events-none" style={{ background: "radial-gradient(1050px 540px at 62% -12%, rgba(90,216,255,0.23), transparent 70%)" }} />
      
      <div className="relative max-w-6xl mx-auto px-6 md:px-10 py-[92px] md:py-[116px] z-10">
        <div className="max-w-2xl mx-auto">
          {/* Speaking Console */}
          <div className="text-center">
            <div className="text-[11.2px] uppercase tracking-[0.2em] text-[#7dccf1]">
              Live voice lab
            </div>
            <h3 className="font-display font-fraunces text-[42px] md:text-[56px] leading-[0.96] tracking-[-0.028em] mt-3">
              Talk to <span className="text-[#9fe8ff]">Mira.</span>
            </h3>
            <p className="mt-3 text-[16.6px] text-[#afcee0] max-w-[520px] mx-auto">
              Type a prompt, pick a voice, and hear it back. Powered by the same text-to-speech API you can build on.
            </p>
          </div>
          <PlaygroundConsole />
        </div>
      </div>
    </section>
  );
}

function PlaygroundConsole() {
  const [voice, setVoice] = useState("Mira");
  const [personality, setPersonality] = useState("Warm");
  const [text, setText] = useState(
    "Hey, I’m Mira from Resonix. Type anything here and press Speak to hear it in this voice."
  );
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [audio, setAudio] = useState<HTMLAudioElement | null>(null);

  // Stop playing audio when voice or text changes
  useEffect(() => {
    if (audio) {
      audio.pause();
      setIsSpeaking(false);
    }
    return () => {
      if (audio) audio.pause();
    };
  }, [voice, personality, text, audio]);

  const voiceIdMap: Record<string, string> = {
    Mira: "azelma",
    Kai: "marius",
    Soren: "javert",
    Ama: "alba",
  };

  const handleSpeak = async () => {
    if (isSpeaking) {
      if (audio) {
        audio.pause();
        audio.currentTime = 0;
      }
      setIsSpeaking(false);
      return;
    }

    setError(null);
    try {
      setLoading(true);
      const res = await fetch("/api/tts/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text,
          voiceId: voiceIdMap[voice] || "azelma",
          modelId: "pocket-tts",
          responseFormat: "wav",
        }),
      });

      if (res.status === 401) {
        setError("Sign in to generate live audio in the full playground.");
        return;
      }
      if (!res.ok) {
        setError("Generation is temporarily unavailable. Please try again shortly.");
        return;
      }

      const data = await res.json();
      if (!data.audioBase64) {
        setError("No audio was returned. Please try again.");
        return;
      }

      const newAudio = new Audio(`data:audio/wav;base64,${data.audioBase64}`);
      setAudio(newAudio);
      newAudio.onended = () => setIsSpeaking(false);
      newAudio.onerror = () => {
        setIsSpeaking(false);
        setError("Could not play the generated audio.");
      };
      setIsSpeaking(true);
      newAudio.play().catch((err) => {
        console.error("Audio playback failed:", err);
        setIsSpeaking(false);
        setError("Could not play the generated audio.");
      });
    } catch (e) {
      console.error("TTS request failed:", e);
      setError("Generation is temporarily unavailable. Please try again shortly.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mt-6 rounded-[22px] border border-white/[0.13] bg-[#0e2436]/95 p-4 md:p-5">
      {/* Selection row */}
      <div className="flex flex-wrap gap-2 text-[12.2px]">
        {["Mira", "Kai", "Soren", "Ama"].map((v) => (
          <button
            key={v}
            type="button"
            onClick={() => setVoice(v)}
            className={cn(
              "px-3 py-1.5 rounded-full border transition-all cursor-pointer",
              voice === v
                ? "bg-[#dff8ff] text-[#072435] border-[#dff8ff] font-semibold"
                : "border-white/[0.16] text-[#bcdde9] hover:border-white/[0.28] hover:bg-white/[0.03]"
            )}
          >
            {v}
          </button>
        ))}
        <div className="w-px h-6 bg-white/[0.15] mx-1 self-center" />
        {["Warm", "Crisp", "Playful", "Calm"].map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => setPersonality(p)}
            className={cn(
              "px-3 py-1.5 rounded-full border transition-all cursor-pointer",
              personality === p
                ? "bg-white/[0.11] text-[#e8fbff] border-white/[0.28] font-semibold"
                : "border-white/[0.13] text-[#a9cad8] hover:border-white/[0.24] hover:bg-white/[0.03]"
            )}
          >
            {p}
          </button>
        ))}
      </div>

      {/* Prompt input */}
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        className="mt-4 w-full h-[116px] rounded-[16px] bg-[#0b1d2d] border border-white/[0.12] px-4 py-3 text-[14.5px] text-[#daf3ff] outline-none focus:border-[#8cdfff]/60 resize-none font-medium transition-colors"
        placeholder="Type what Mira should say…"
      />

      {/* Console trigger controls */}
      <div className="mt-3 flex items-center justify-between">
        <div className="text-[12px] text-[#8bbed0] font-medium">
          Text-to-speech • {voice} • {personality}
        </div>
        <button
          type="button"
          onClick={handleSpeak}
          disabled={loading}
          className={cn(
            "px-5 py-2.5 rounded-full text-[13.4px] font-semibold transition-all cursor-pointer disabled:opacity-50",
            isSpeaking
              ? "bg-[#ff7951] text-white hover:bg-[#ff6538]"
              : "bg-[#dff8ff] text-[#072736] hover:bg-[#cbf4ff]"
          )}
        >
          {loading ? "Generating..." : isSpeaking ? "Stop" : "▶ Speak"}
        </button>
      </div>

      {/* Waveform Visualization */}
      <div className="mt-4 h-[68px] rounded-[14px] bg-[#0a1b29] border border-white/[0.085] overflow-hidden relative">
        <MiniWave isSpeaking={isSpeaking} />
      </div>

      {error && (
        <p className="mt-3 text-[12.5px] text-[#ffb59a] font-medium">{error}</p>
      )}
    </div>
  );
}

function MiniWave({ isSpeaking }: { isSpeaking: boolean }) {
  return (
    <div className="absolute inset-0 flex items-center justify-center gap-[3.2px] px-4">
      {Array.from({ length: 72 }).map((_, i) => (
        <motion.div
          key={i}
          className="w-[2.45px] rounded-full bg-[#79d8f7]"
          animate={isSpeaking ? { height: [6, 18 + Math.sin(i * 1.9) * 14 + Math.random() * 14, 7] } : { height: 6 }}
          transition={
            isSpeaking
              ? { duration: 0.52 + (i % 5) * 0.07, repeat: Infinity, repeatType: "mirror", ease: "easeInOut" }
              : { duration: 0.2 }
          }
          style={{ opacity: 0.92 - Math.abs(i - 36) / 68 }}
        />
      ))}
    </div>
  );
}

