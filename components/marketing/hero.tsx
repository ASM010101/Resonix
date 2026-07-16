"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  motion,
  useScroll,
  useTransform,
  useInView,
  useSpring,
  type MotionValue,
} from "framer-motion";
import { ArrowRight, Play, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

/* ─── Constants ─────────────────────────────────────────────────────────────── */

const STATS: { label: string; value: string; numeric: number; prefix?: string; suffix: string }[] = [
  { label: "Voices Generated", numeric: 10, suffix: "M+", value: "10M+" },
  { label: "Languages", numeric: 50, suffix: "+", value: "50+" },
  { label: "Latency", numeric: 100, prefix: "<", suffix: "ms", value: "<100ms" },
  { label: "Uptime", numeric: 99.9, suffix: "%", value: "99.9%" },
];

const BAR_HEIGHTS = [20, 45, 70, 55, 85, 40, 90, 60, 35, 75, 50, 80, 30, 65, 45, 95, 55, 40, 70, 85, 30, 60, 75, 45];

/* ─── AnimatedCounter ───────────────────────────────────────────────────────── */

function AnimatedCounter({
  target,
  prefix = "",
  suffix,
  decimals = 0,
  duration = 2000,
  inView,
}: {
  target: number;
  prefix?: string;
  suffix: string;
  decimals?: number;
  duration?: number;
  inView: boolean;
}) {
  const [count, setCount] = useState(0);
  const hasAnimated = useRef(false);

  useEffect(() => {
    if (!inView || hasAnimated.current) return;
    hasAnimated.current = true;

    const startTime = performance.now();
    const step = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(eased * target);
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [inView, target, duration]);

  const display = decimals > 0 ? count.toFixed(decimals) : Math.round(count).toString();
  return (
    <span>
      {prefix}
      {display}
      {suffix}
    </span>
  );
}

/* ─── ScrollWaveformBar ─────────────────────────────────────────────────────── */

function ScrollWaveformBar({
  baseHeight,
  index,
  scrollYProgress,
}: {
  baseHeight: number;
  index: number;
  scrollYProgress: MotionValue<number>;
}) {
  // Each bar dances based on scroll, with a phase offset for variety.
  // Uses sin wave derived from scroll position to animate scaleY.
  const phase = index * 0.55;
  const frequency = 3 + (index % 5) * 1.2;

  const scaleY = useTransform(scrollYProgress, (v) => {
    const wave = Math.sin(v * Math.PI * frequency + phase);
    // Map sin(-1..1) to a scale range of 0.2..1.0
    return 0.2 + (wave + 1) * 0.4;
  });

  const springScale = useSpring(scaleY, { stiffness: 300, damping: 20 });

  return (
    <motion.div
      className="w-1.5 rounded-full bg-primary/70"
      style={{
        height: `${baseHeight}%`,
        scaleY: springScale,
        transformOrigin: "bottom",
      }}
    />
  );
}

/* ─── BlurReveal ────────────────────────────────────────────────────────────── */

function BlurReveal({
  children,
  delay = 0,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 32, filter: "blur(10px)" }}
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      transition={{
        duration: 0.8,
        delay,
        ease: [0.25, 0.4, 0.25, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/* ─── Hero ──────────────────────────────────────────────────────────────────── */

const hasClerk = !!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;

export function Hero() {
  const signupUrl = hasClerk ? "/signup" : "/studio";
  const sectionRef = useRef<HTMLElement>(null);
  const statsRef = useRef<HTMLDivElement>(null);
  const statsInView = useInView(statsRef, { once: true, margin: "-80px" });

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  // Parallax transforms — headline moves slower, waveform moves faster
  const headlineY = useTransform(scrollYProgress, [0, 1], [0, -120]);
  const subheadlineY = useTransform(scrollYProgress, [0, 1], [0, -80]);
  const ctaY = useTransform(scrollYProgress, [0, 1], [0, -40]);
  const waveformY = useTransform(scrollYProgress, [0, 1], [0, -30]);
  const headlineOpacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);

  // Parallax orbs — each moves at a different speed for depth
  const orb1Y = useTransform(scrollYProgress, [0, 1], [0, -200]);
  const orb1X = useTransform(scrollYProgress, [0, 1], [0, 60]);
  const orb1Scale = useTransform(scrollYProgress, [0, 0.5, 1], [1, 1.15, 0.9]);

  const orb2Y = useTransform(scrollYProgress, [0, 1], [0, -140]);
  const orb2X = useTransform(scrollYProgress, [0, 1], [0, -80]);
  const orb2Scale = useTransform(scrollYProgress, [0, 0.5, 1], [1, 1.08, 1.2]);

  const orb3Y = useTransform(scrollYProgress, [0, 1], [0, -280]);
  const orb3X = useTransform(scrollYProgress, [0, 1], [0, 40]);
  const orb3Scale = useTransform(scrollYProgress, [0, 0.5, 1], [1, 1.2, 0.85]);

  // No spring on waveform — prevents overshoot past section bounds

  return (
    <section
      ref={sectionRef}
      className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden pt-16"
    >
      {/* Grid background */}
      <div className="absolute inset-0 grid-bg opacity-30" />

      {/* Gradient overlay */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ background: "var(--gradient-hero)" }}
      />

      {/* Parallax floating orbs — scroll-linked motion */}
      <motion.div
        className="absolute -top-20 -left-20 rounded-full blur-3xl pointer-events-none"
        style={{
          width: 600,
          height: 600,
          background: "var(--orb-1)",
          y: orb1Y,
          x: orb1X,
          scale: orb1Scale,
        }}
      />
      <motion.div
        className="absolute top-20 -right-20 rounded-full blur-3xl pointer-events-none"
        style={{
          width: 500,
          height: 500,
          background: "var(--orb-2)",
          y: orb2Y,
          x: orb2X,
          scale: orb2Scale,
        }}
      />
      <motion.div
        className="absolute -bottom-20 left-1/3 rounded-full blur-3xl pointer-events-none"
        style={{
          width: 400,
          height: 400,
          background: "var(--orb-3)",
          y: orb3Y,
          x: orb3X,
          scale: orb3Scale,
        }}
      />

      {/* Content */}
      <div className="relative z-10 mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 text-center">
        {/* Badge */}
        <BlurReveal delay={0}>
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-primary/30 bg-primary/10 text-sm font-medium text-primary mb-8">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-primary" />
            </span>
            Introducing Resonix v1.0
            <Sparkles className="h-3.5 w-3.5" />
          </div>
        </BlurReveal>

        {/* H1 — parallax (moves slower than page scroll) */}
        <motion.div style={{ y: headlineY, opacity: headlineOpacity }}>
          <BlurReveal delay={0.12}>
            <h1 className="heading-display text-3xl sm:text-5xl md:text-7xl lg:text-8xl mb-6">
              Voice AI That Sounds
              <br />
              <span className="gradient-text">Impossibly Real</span>
            </h1>
          </BlurReveal>
        </motion.div>

        {/* Subheadline — slightly less parallax */}
        <motion.div style={{ y: subheadlineY }}>
          <BlurReveal delay={0.24}>
            <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
              Generate, clone, and stream lifelike voices at scale. The most powerful
              voice platform for developers, creators, and businesses worldwide.
            </p>
          </BlurReveal>
        </motion.div>

        {/* CTAs */}
        <motion.div style={{ y: ctaY }}>
          <BlurReveal delay={0.36}>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-14">
              <Link href={signupUrl}>
                <Button size="lg" className="gap-2 px-8 h-12 text-base glow-primary-sm">
                  Start Building Free
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/playground">
                <Button
                  size="lg"
                  variant="outline"
                  className="gap-2 px-8 h-12 text-base"
                >
                  <Play className="h-4 w-4 fill-current" />
                  Hear the Difference
                </Button>
              </Link>
            </div>
          </BlurReveal>
        </motion.div>

        {/* Stats — count up when in view */}
        <BlurReveal delay={0.48}>
          <div
            ref={statsRef}
            className="flex flex-wrap items-center justify-center gap-6 sm:gap-10 mb-16 text-sm text-muted-foreground"
          >
            {STATS.map((stat, i) => (
              <div key={stat.label} className="flex items-center gap-3">
                {i > 0 && <span className="hidden sm:block h-4 w-px bg-border" />}
                <div className="text-center">
                  <span className="font-display font-bold text-lg text-foreground">
                    <AnimatedCounter
                      target={stat.numeric}
                      prefix={stat.prefix}
                      suffix={stat.suffix}
                      decimals={stat.label === "Uptime" ? 1 : 0}
                      inView={statsInView}
                    />
                  </span>
                  <span className="ml-1.5">{stat.label}</span>
                </div>
              </div>
            ))}
          </div>
        </BlurReveal>

        {/* Scroll-linked waveform — bars dance with scroll, moves faster (depth) */}
        <motion.div style={{ y: waveformY }}>
          <BlurReveal delay={0.6}>
            <div className="flex items-end justify-center gap-1 h-20 mx-auto max-w-md">
              {BAR_HEIGHTS.map((h, i) => (
                <ScrollWaveformBar
                  key={i}
                  baseHeight={h}
                  index={i}
                  scrollYProgress={scrollYProgress}
                />
              ))}
            </div>
          </BlurReveal>
        </motion.div>
      </div>

      {/* Bottom fade */}
      <div className="absolute bottom-0 inset-x-0 h-32 pointer-events-none bg-gradient-to-t from-background to-transparent" />
    </section>
  );
}
