"use client";

import { useMemo } from "react";
import { motion, useTransform, MotionValue } from "framer-motion";

interface ResonixConsoleCardProps {
  progress: MotionValue<number>;
  isMobile?: boolean;
}

export function ResonixConsoleCard({ progress, isMobile = false }: ResonixConsoleCardProps) {
  // Safe dynamic transformations: fallback to static values if mobile or if progress is missing
  const glow = useTransform(progress, [0.34, 0.9], [0, 1]);

  return (
    <div className="relative font-instrument">
      <div className="rounded-[28px] border border-[#ead3bc] bg-[#fcf5eb]/90 backdrop-blur-xl shadow-[0_34px_90px_rgba(96,48,16,0.17)] overflow-hidden">
        {/* Header */}
        <div className="px-6 pt-5 pb-4 border-b border-[#e8cfb8] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-[#241610] text-[#f7e4cf] flex items-center justify-center text-[12.7px] font-medium font-fraunces">
              Rx
            </div>
            <div>
              <div className="text-[13.2px] font-semibold text-[#24170f] tracking-tight">
                Resonix Call Lab
              </div>
              <div className="text-[11.6px] text-[#7e5440]">live • us-east • 28ms</div>
            </div>
          </div>
          <div className="text-[11px] text-[#99674b] font-mono">v2.1 • s2s</div>
        </div>

        {/* Content */}
        <div className="px-6 pt-5">
          <div className="text-[11.2px] uppercase tracking-wider text-[#aa6947]">Now speaking</div>
          <div className="mt-1 text-[20.4px] font-bold font-fraunces text-[#26180f]">
            Mira — Warm EN • Casual
          </div>

          {/* Waveform */}
          <div className="mt-5 h-[88px] rounded-[18px] bg-[#f3e0cb] border border-[#e2c3a5] relative overflow-hidden">
            <VoiceBars />
            {!isMobile && (
              <motion.div
                style={{ opacity: glow }}
                className="absolute inset-0 bg-[radial-gradient(480px_180px_at_70%_40%,rgba(107,217,255,0.14),transparent_72%)]"
              />
            )}
          </div>

          <div className="mt-4 text-[13.2px] leading-relaxed text-[#503124]">
            “Hey — I’m Mira from Resonix. I can hear you clearly. Want me to try a different accent or speed?”
          </div>

          {/* Stats Grid */}
          <div className="mt-5 grid grid-cols-3 gap-2 text-[11.3px]">
            {[
              ["Latency", "312 ms"],
              ["Interrupts", "Yes"],
              ["Languages", "42"],
            ].map(([k, v]) => (
              <div key={k} className="rounded-xl bg-[#f2e0cb] border border-[#e1c1a3] px-3 py-2.5">
                <div className="text-[#8e5e41]">{k}</div>
                <div className="text-[#23130c] font-semibold">{v}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Action footer */}
        <div className="px-6 py-4 mt-4 border-t border-[#e8cfb8] bg-[#f8e8d7]/95 flex items-center justify-between">
          <div className="text-[12.25px] text-[#67402c]">
            Press{" "}
            <kbd className="px-1.5 py-0.5 rounded bg-white/70 border border-[#deb698] text-[11px] font-mono">
              Space
            </kbd>{" "}
            to talk
          </div>
          <button className="px-3.5 py-2 rounded-full bg-[#22150f] text-[#f7e5d1] text-[12.5px] font-medium hover:bg-black transition-colors">
            Start call
          </button>
        </div>
      </div>
      
      {/* Background shadow glow */}
      <div className="absolute -inset-6 -z-10 rounded-[42px] blur-[54px] opacity-[.18]" style={{ background: "radial-gradient(600px 220px at 60% 50%, #ff9655, transparent 70%)" }} />
    </div>
  );
}

function VoiceBars() {
  const bars = useMemo(
    () => Array.from({ length: 64 }, (_, i) => 0.26 + Math.sin(i * 0.73) * 0.16 + Math.random() * 0.22),
    []
  );

  return (
    <div className="absolute inset-0 flex items-center px-5 gap-[5px]">
      {bars.map((h, i) => (
        <div key={i} className="flex-1 h-[42px] relative">
          <div
            className="absolute bottom-1/2 left-1/2 w-[2.35px] -translate-x-1/2 rounded-full bg-[#c27646]/85"
            style={{
              height: `${Math.max(5, h * 84)}px`,
              opacity: 0.82,
            }}
          />
          <div
            className="absolute top-1/2 left-1/2 w-[2.35px] -translate-x-1/2 rounded-full bg-[#a4562c]/80"
            style={{
              height: `${Math.max(4, h * 62)}px`,
              opacity: 0.72,
            }}
          />
        </div>
      ))}
    </div>
  );
}
