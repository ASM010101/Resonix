"use client";

import { useRef, useState, useCallback } from "react";
import { motion, useScroll, useTransform, useMotionValueEvent, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

/* ─── Capability data ───────────────────────────────────────────────────────── */

const CAPABILITIES = [
  {
    title: "Text to Speech",
    description:
      "Transform text into lifelike speech with emotional control across 50+ languages. Every syllable, every inflection — indistinguishable from a real human voice.",
    tag: "TTS",
    gradient: "from-violet-500 to-purple-600",
  },
  {
    title: "Voice Cloning",
    description:
      "Clone any voice from a 10-second sample. Instant, realistic, yours. Preserve the unique timbre, cadence, and character that makes every voice one-of-a-kind.",
    tag: "Clone",
    gradient: "from-indigo-500 to-blue-600",
  },
  {
    title: "Real-time Streaming",
    description:
      "Sub-100ms latency. Stream voice directly into your AI agents and apps. No buffering, no waiting — just seamless, instant voice at the speed of thought.",
    tag: "Stream",
    gradient: "from-cyan-500 to-sky-600",
  },
  {
    title: "Speech Transform",
    description:
      "Convert voices, change emotions, switch accents — all in real-time. Reshape any voice into anything you need while preserving the natural flow of speech.",
    tag: "Transform",
    gradient: "from-emerald-500 to-teal-600",
  },
];

const COLORS = [
  { from: "#8B5CF6", to: "#A78BFA" },
  { from: "#6366F1", to: "#818CF8" },
  { from: "#06B6D4", to: "#22D3EE" },
  { from: "#10B981", to: "#34D399" },
];

const STATUS_LABELS = [
  "Generating waveform...",
  "Cloning voice pattern...",
  "Streaming live...",
  "Transforming voice...",
];

/* ─── Static waveform patterns (precomputed) ─────────────────────────────── */

const BAR_COUNT = 40;

function makePattern(fn: (t: number) => number): number[] {
  return Array.from({ length: BAR_COUNT }, (_, i) => fn(i / BAR_COUNT));
}

const PATTERNS = [
  makePattern((t) => 0.2 + 0.7 * Math.abs(Math.sin(t * Math.PI * 3))),
  makePattern((t) => 0.15 + 0.5 * Math.exp(-Math.pow((t - 0.3) * 6, 2)) + 0.5 * Math.exp(-Math.pow((t - 0.7) * 6, 2))),
  makePattern((t) => 0.1 + 0.8 * Math.abs(Math.sin(t * Math.PI * 8)) * (0.3 + 0.7 * t)),
  makePattern((t) => 0.4 + 0.3 * Math.sin(t * Math.PI * 4) + 0.3 * Math.cos(t * Math.PI * 2.5)),
];

/* ─── Waveform (uses CSS transitions, no per-frame React state) ──────────── */

function Waveform({ activeIndex }: { activeIndex: number }) {
  const color = COLORS[activeIndex];
  const bars = PATTERNS[activeIndex];

  return (
    <div className="relative w-full h-full flex items-center justify-center">
      {/* Background glow — CSS transition, no motion value */}
      <div
        className="absolute inset-0 rounded-3xl opacity-20 blur-3xl transition-all duration-1000"
        style={{
          background: `radial-gradient(ellipse at center, ${color.from}50 0%, transparent 70%)`,
        }}
      />

      {/* Bars — CSS transition for height, no React re-renders */}
      <div className="relative flex items-center justify-center gap-[3px] h-32 sm:h-44 lg:h-56 w-full max-w-xs sm:max-w-sm px-4">
        {bars.map((h, i) => (
          <div
            key={i}
            className="rounded-full flex-1 min-w-[2px] max-w-[5px]"
            style={{
              height: `${Math.max(8, h * 100)}%`,
              opacity: 0.5 + h * 0.5,
              background: `linear-gradient(to top, ${color.from}, ${color.to})`,
              boxShadow: `0 0 ${3 + h * 5}px ${color.from}50`,
              transition: "height 0.8s cubic-bezier(0.25, 0.4, 0.25, 1), opacity 0.6s ease, background 0.8s ease, box-shadow 0.8s ease",
              transitionDelay: `${i * 15}ms`,
            }}
          />
        ))}
      </div>

      {/* Status label */}
      <div
        className="absolute bottom-2 sm:bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all duration-500"
        style={{
          background: `${color.from}20`,
          border: `1px solid ${color.from}30`,
          color: color.to,
        }}
      >
        <span
          className="w-1.5 h-1.5 rounded-full animate-pulse"
          style={{ background: color.to }}
        />
        {STATUS_LABELS[activeIndex]}
      </div>
    </div>
  );
}

/* ─── Progress dots ───────────────────────────────────────────────────────── */

function ProgressDots({ activeIndex }: { activeIndex: number }) {
  return (
    <div className="flex lg:flex-col items-center gap-4">
      {CAPABILITIES.map((cap, i) => (
        <div key={cap.tag} className="relative flex items-center justify-center">
          <div
            className={cn(
              "w-3 h-3 rounded-full transition-all duration-500",
              i === activeIndex
                ? "bg-primary scale-[1.4]"
                : i < activeIndex
                  ? "bg-primary/60"
                  : "bg-border"
            )}
          />
          {i === activeIndex && (
            <motion.div
              className="absolute w-6 h-6 rounded-full border-2"
              style={{ borderColor: "var(--primary)" }}
              animate={{ scale: [1, 1.8, 1], opacity: [0.5, 0, 0.5] }}
              transition={{ duration: 2, repeat: Infinity }}
            />
          )}
          {i < CAPABILITIES.length - 1 && (
            <>
              <div
                className={cn(
                  "hidden lg:block absolute top-full left-1/2 -translate-x-1/2 w-px h-4 transition-colors duration-300",
                  i < activeIndex ? "bg-primary/50" : "bg-border"
                )}
              />
              <div
                className={cn(
                  "block lg:hidden absolute left-full top-1/2 -translate-y-1/2 h-px w-4 transition-colors duration-300",
                  i < activeIndex ? "bg-primary/50" : "bg-border"
                )}
              />
            </>
          )}
        </div>
      ))}
    </div>
  );
}

/* ─── Main component ─────────────────────────────────────────────────────── */

export function VoiceShowcase() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const prevIndex = useRef(0);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  // Only update state when the segment CHANGES — not on every pixel
  const handleScroll = useCallback((latest: number) => {
    const clamped = Math.max(0, Math.min(0.999, latest));
    const index = Math.min(3, Math.floor(clamped * 4));
    if (index !== prevIndex.current) {
      prevIndex.current = index;
      setActiveIndex(index);
    }
  }, []);

  useMotionValueEvent(scrollYProgress, "change", handleScroll);

  const progressWidth = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);
  const cap = CAPABILITIES[activeIndex];

  return (
    <section
      ref={containerRef}
      id="voice-showcase"
      className="relative"
      style={{ height: "300vh" }}
    >
      {/* Sticky viewport — SOLID background */}
      <div className="sticky top-0 h-screen overflow-hidden" style={{ backgroundColor: "var(--background)" }}>
        {/* Background */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute inset-0 grid-bg opacity-[0.05]" />
          <div className="absolute inset-0" style={{ background: "var(--gradient-glow)" }} />
        </div>

        {/* Progress bar */}
        <div className="relative z-20 w-full h-[2px] bg-border/30">
          <motion.div
            className="h-full rounded-full"
            style={{
              width: progressWidth,
              background: "var(--gradient-primary)",
              boxShadow: "0 0 12px rgba(139, 92, 246, 0.5)",
            }}
          />
        </div>

        {/* Heading */}
        <div className="relative z-10 pt-6 sm:pt-10 pb-2 sm:pb-4 text-center px-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-border bg-muted/50 text-xs font-medium text-muted-foreground mb-3">
            Voice Capabilities
          </div>
          <h2 className="heading-xl text-2xl sm:text-3xl lg:text-5xl">
            See It{" "}
            <span className="gradient-text">in Action</span>
          </h2>
        </div>

        {/* Two-column layout */}
        <div
          className="relative z-10 flex flex-col lg:flex-row items-center lg:items-stretch max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 gap-6 lg:gap-10"
          style={{ height: "calc(100vh - 160px)" }}
        >
          {/* LEFT — Waveform */}
          <div className="relative w-full lg:w-1/2 flex items-center justify-center min-h-[200px] sm:min-h-[260px] lg:min-h-0 flex-shrink-0 lg:flex-shrink">
            <Waveform activeIndex={activeIndex} />
          </div>

          {/* CENTER — Progress dots (desktop) */}
          <div className="hidden lg:flex items-center justify-center flex-shrink-0">
            <ProgressDots activeIndex={activeIndex} />
          </div>

          {/* RIGHT — Active capability card */}
          <div className="w-full lg:w-1/2 flex flex-col justify-center min-h-0">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeIndex}
                initial={{ opacity: 0, y: 24, filter: "blur(6px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -24, filter: "blur(6px)" }}
                transition={{ duration: 0.4, ease: [0.25, 0.4, 0.25, 1] }}
                className="relative glass rounded-2xl p-6 sm:p-8 border border-primary/20"
              >
                {/* Active line */}
                <div
                  className="absolute left-0 top-6 bottom-6 w-[3px] rounded-full"
                  style={{ background: "var(--gradient-primary)" }}
                />

                <div className="flex items-center gap-3 mb-4">
                  <div
                    className={cn(
                      "inline-flex items-center justify-center w-9 h-9 rounded-xl text-xs font-bold bg-gradient-to-br text-white",
                      cap.gradient
                    )}
                  >
                    {String(activeIndex + 1).padStart(2, "0")}
                  </div>
                  <div className="inline-flex px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-primary/15 text-primary">
                    {cap.tag}
                  </div>
                </div>

                <h3 className="font-display font-bold text-2xl sm:text-3xl mb-3 text-foreground">
                  {cap.title}
                </h3>

                <p className="text-sm sm:text-base leading-relaxed text-muted-foreground">
                  {cap.description}
                </p>
              </motion.div>
            </AnimatePresence>

            {/* Tag indicators */}
            <div className="flex items-center justify-center gap-2 mt-4 text-xs text-muted-foreground">
              {CAPABILITIES.map((c, i) => (
                <span
                  key={c.tag}
                  className={cn(
                    "px-2 py-0.5 rounded-full transition-all duration-300",
                    i === activeIndex
                      ? "bg-primary/15 text-primary font-medium"
                      : "text-muted-foreground/40"
                  )}
                >
                  {c.tag}
                </span>
              ))}
            </div>
          </div>

          {/* MOBILE — Progress dots */}
          <div className="flex lg:hidden items-center justify-center pb-4">
            <ProgressDots activeIndex={activeIndex} />
          </div>
        </div>

        {/* Bottom fade */}
        <div className="absolute bottom-0 inset-x-0 h-16 pointer-events-none bg-gradient-to-t from-background to-transparent z-20" />
      </div>
    </section>
  );
}
