"use client";

import { useRef, useState, useEffect } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform, useSpring, type MotionValue } from "framer-motion";

const hasClerk = !!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;

export function CoastalScrollTheater() {
  const signupUrl = hasClerk ? "/signup" : "/studio";

  const containerRef = useRef<HTMLDivElement>(null);
  const [isMobile, setIsMobile] = useState(false);

  // Resize listener to disable heavy scroll physics on mobile
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 1024);
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Hook up Framer Motion scroll tracker for desktop scroll storytelling
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 80,
    damping: 30,
    mass: 0.4,
  });

  // Background and element transformations linked to scroll progress (0 -> 1)
  const skyTop = useTransform(smoothProgress, [0, 0.38, 0.68, 1], ["#fde8c8", "#f7aa73", "#142a47", "#04111e"]);
  const skyBottom = useTransform(smoothProgress, [0, 0.38, 0.68, 1], ["#f9c68b", "#e86d44", "#0a1c31", "#020910"]);
  const skyFloor = useTransform(smoothProgress, [0, 0.38, 0.68, 1], ["#f5cca0", "#d87443", "#061624", "#010910"]);
  const sunY = useTransform(smoothProgress, [0, 0.65], ["18%", "84%"]);
  const sunOpacity = useTransform(smoothProgress, [0, 0.58, 0.72], [1, 1, 0]);
  const moonOpacity = useTransform(smoothProgress, [0.55, 0.73], [0, 1]);

  const sunScale = useTransform(smoothProgress, [0, 0.4], [1, 0.83]);
  const horizonY = useTransform(smoothProgress, [0, 1], ["51%", "42%"]);
  const vignette = useTransform(smoothProgress, [0.55, 1], [0, 0.56]);

  const landX = useTransform(smoothProgress, [0, 1], ["0%", "-6%"]);
  const landScale = useTransform(smoothProgress, [0, 1], [1, 1.04]);

  const cloud1X = useTransform(smoothProgress, [0, 1], ["0%", "18%"]);
  const cloud2X = useTransform(smoothProgress, [0, 1], ["0%", "-14%"]);

  const oceanGlow = useTransform(smoothProgress, [0.35, 0.7, 1], [0, 0.65, 1]);
  const waterDepthTint = useTransform(smoothProgress, [0.44, 1], [0, 1]);

  const copyY = useTransform(smoothProgress, [0, 0.22], ["0%", "-34%"]);
  const copyOpacityPhase1 = useTransform(smoothProgress, [0, 0.18, 0.33], [1, 1, 0]);
  const copy2Opacity = useTransform(smoothProgress, [0.28, 0.45, 0.6], [0, 1, 0]);
  const copy3Opacity = useTransform(smoothProgress, [0.58, 0.73, 0.98], [0, 1, 1]);

  // Wave parallax transforms
  const w1x = useTransform(smoothProgress, [0, 1], ["-2%", "3%"]);
  const w2x = useTransform(smoothProgress, [0, 1], ["1%", "-4.5%"]);
  const w3x = useTransform(smoothProgress, [0, 1], ["-1.5%", "2.8%"]);
  const w4x = useTransform(smoothProgress, [0, 1], ["2%", "-2%"]);

  // Wave gradient color transforms (sunset orange to deep blue) to fix division issues
  const w3ColorStart = useTransform(smoothProgress, [0.15, 0.55], ["#c16a36", "#1b4962"]);
  const w3ColorEnd = useTransform(smoothProgress, [0.15, 0.55], ["#a55224", "#0d2538"]);
  const w4ColorStart = useTransform(smoothProgress, [0.15, 0.55], ["#a55224", "#17445d"]);
  const w4ColorEnd = useTransform(smoothProgress, [0.15, 0.55], ["#7c3710", "#081826"]);

  // These two are only rendered in the desktop JSX below, but React Hooks must run
  // unconditionally on every render regardless of the isMobile early return.
  const skyGradient = useTransform(
    [skyTop, skyBottom, skyFloor],
    ([t, b, f]) => `linear-gradient(180deg, ${t} 0%, ${b} 68%, ${f} 100%)`
  );
  const scrollIndicatorOpacity = useTransform(smoothProgress, [0, 0.18], [1, 0]);

  // Mobile layout: Render a simplified stacked representation (no scroll physics block)
  if (isMobile) {
    return (
      <div className="relative w-full bg-[#f6efe5] text-[#201610] font-instrument pb-16">
        {/* Sky / Sunset Header */}
        <div 
          className="relative px-6 py-28 flex flex-col items-center text-center overflow-hidden border-b border-[#e5cfb8]"
          style={{
            background: "linear-gradient(180deg, #fde8c8 0%, #f9c68b 68%, #f6efe5 100%)",
          }}
        >
          {/* Logo bar context */}
          <div className="inline-flex items-center gap-2 text-[11.5px] uppercase tracking-[0.18em] text-[#714426] mb-6">
            <span className="w-6 h-px bg-[#b86e3d]"></span>
            Voice AI / Resonix
          </div>
          <h1 className="font-display font-fraunces text-4xl sm:text-6xl md:text-7xl leading-tight text-[#271714]">
            Voice AI That Sounds<br className="sm:hidden" /> Impossibly
            <em className="font-display font-[550] not-italic text-[#b75421]"> Real.</em>
          </h1>
          <p className="mt-6 max-w-[540px] text-base sm:text-lg leading-relaxed text-[#4a3020]/90">
            Generate, clone, and stream lifelike voices at scale. The most powerful voice platform for developers, creators, and businesses worldwide.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <a href="#playground" className="px-6 py-3 rounded-full bg-[#241610] text-[#fbeee1] text-[13.8px] font-medium hover:bg-black transition-colors">
              Hear the Difference
            </a>
            <Link href={signupUrl} className="px-6 py-3 rounded-full border border-[#c98b62]/80 text-[#40281a] text-[13.8px] font-medium bg-[#f7e7d6]/70 backdrop-blur hover:bg-[#f4dfca] transition-colors">
              Start Building Free
            </Link>
          </div>
          <div className="mt-8 flex items-center gap-5 text-xs text-[#5a3b28] font-bold">
            <span>&lt;100ms first-byte latency</span>
            <span>·</span>
            <span>99.9% platform uptime</span>
          </div>
        </div>

        {/* Tide / Transition section */}
        <div className="relative px-6 py-20 flex flex-col items-center text-center overflow-hidden border-b border-[#e5cfb8]"
          style={{ background: "linear-gradient(180deg, #f6efe5 0%, #e2cfb6 100%)" }}
        >
          <div className="text-[11.5px] uppercase tracking-[0.19em] text-[#b0734a] mb-4">Native Speech-to-Speech</div>
          <h2 className="font-display font-fraunces text-3xl sm:text-5xl leading-tight text-[#2c150b]">
            Robotic IVRs get washed out.
          </h2>
          <p className="mt-4 max-w-[500px] text-sm sm:text-base text-[#563a29] leading-relaxed">
            Customers can hear the difference. Resonix holds cadence, breath, and emotion naturally across all 50+ supported languages.
          </p>
        </div>

        {/* Deep ocean representation */}
        <div className="relative px-6 py-20 flex flex-col items-center text-center text-[#dfefff] overflow-hidden"
          style={{ background: "linear-gradient(180deg, #0d2238 0%, #04111e 100%)" }}
        >
          <div className="text-[11px] uppercase tracking-[0.22em] text-[#87d7f3] mb-4">Developer-First Engine</div>
          <h2 className="font-display font-fraunces text-3xl sm:text-5xl leading-tight text-[#eaf7ff]">
            The voice layer for the internet.
          </h2>
          <p className="mt-4 max-w-[500px] text-sm sm:text-base text-[#b7d7ea]/90 leading-relaxed">
            Switched from ElevenLabs. Better quality, 3x cheaper. Integrate voice into your application in minutes with WebRTC, SIP, or phone numbers.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2 text-[11px] text-[#a4d5e8]">
            <span className="px-3 py-1.5 rounded-full bg-white/[0.063] border border-white/[0.13]">Voice cloning</span>
            <span className="px-3 py-1.5 rounded-full bg-white/[0.063] border border-white/[0.13]">Real-time Streaming</span>
            <span className="px-3 py-1.5 rounded-full bg-white/[0.063] border border-white/[0.13]">Multi-Model Engine</span>
          </div>
        </div>
      </div>
    );
  }

  // Desktop layout: Full sticky scroll-animated storytelling experience
  return (
    <div ref={containerRef} className="relative w-full font-instrument" style={{ height: "325vh" }}>
      <div className="sticky top-0 w-full h-screen overflow-hidden">
        {/* SKY BACKDROP */}
        <motion.div
          className="absolute inset-0 pointer-events-none"
          style={{ background: skyGradient }}
        />

        {/* Subtle noise grain filter overlay */}
        <div
          className="absolute inset-0 opacity-[0.065] mix-blend-multiply pointer-events-none"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.82' numOctaves='4'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
          }}
        />

        {/* Sun element */}
        <motion.div
          className="absolute left-[73%] -translate-x-1/2 pointer-events-none"
          style={{ top: sunY, opacity: sunOpacity, scale: sunScale }}
        >
          <div className="relative">
            <div
              className="w-[120px] h-[120px] md:w-[168px] md:h-[168px] rounded-full"
              style={{
                background: "radial-gradient(circle at 38% 36%, #fff4e2 0%, #ffd4a4 28%, #ff8b43 58%, #ff5b22 100%)",
                boxShadow: "0 12px 80px rgba(255,119,45,0.52), 0 0 140px rgba(255,197,125,0.34)",
              }}
            />
            <div
              className="absolute inset-[-34px] rounded-full blur-3xl opacity-75"
              style={{ background: "radial-gradient(circle, rgba(255,174,93,0.44) 0%, rgba(255,117,34,0.0) 72%)" }}
            />
          </div>
        </motion.div>

        {/* Moon element */}
        <motion.div className="absolute left-[78%] -translate-x-1/2 top-[21%] pointer-events-none" style={{ opacity: moonOpacity }}>
          <div className="w-[68px] h-[68px] rounded-full bg-[#dfefff] shadow-[0_0_58px_rgba(210,237,255,0.39)] relative overflow-hidden">
            <div className="absolute w-[18px] h-[18px] bg-[#c1d9e9]/50 rounded-full top-[18px] left-[17px]"></div>
            <div className="absolute w-[10px] h-[10px] bg-[#bfd6e6]/42 rounded-full top-[38px] left-[34px]"></div>
          </div>
        </motion.div>

        {/* Background clouds */}
        <motion.div className="absolute left-[12%] top-[18%] opacity-[.78] pointer-events-none" style={{ x: cloud1X }}>
          <CloudBlob w={230} />
        </motion.div>
        <motion.div className="absolute right-[13%] top-[27%] opacity-[.56] pointer-events-none" style={{ x: cloud2X }}>
          <CloudBlob w={180} />
        </motion.div>

        {/* Distant skyline/cliffs layout */}
        <div className="absolute left-0 right-0 pointer-events-none" style={{ top: "41.5%" }}>
          <svg viewBox="0 0 1440 120" className="w-full h-[112px] opacity-[0.55]" preserveAspectRatio="none">
            <path
              d="M0 95 C220 58 380 78 560 60 C730 39 840 78 1020 61 C1180 46 1320 64 1440 45 L1440 120 L0 120Z"
              fill="#e9b98c"
              opacity=".55"
            />
          </svg>
        </div>

        {/* Dynamic Ocean waves */}
        <motion.div className="absolute inset-x-0 pointer-events-none" style={{ top: horizonY }}>
          <div className="relative w-full">
            {/* Water glint light highlights */}
            <motion.div
              style={{ opacity: oceanGlow }}
              className="absolute left-0 right-0 h-[160px] -top-[60px] pointer-events-none"
            >
              <div
                className="h-full w-full"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(255,210,160,0.31) 0%, rgba(255,163,102,0.15) 29%, rgba(12,89,112,0.0) 100%)",
                }}
              />
            </motion.div>

            {/* Parallax Wave Paths */}
            <div className="relative">
              <motion.div style={{ x: w1x }} className="absolute left-[-4%] right-[-4%] top-[-14px]">
                <svg viewBox="0 0 1440 95" className="w-full h-[90px]" preserveAspectRatio="none">
                  <path
                    d="M0 44 C160 22 300 62 460 44 C640 23 760 60 920 45 C1095 29 1252 60 1440 33 L1440 95 L0 95Z"
                    fill="#d07c48"
                    opacity="0.73"
                  />
                </svg>
              </motion.div>
              <motion.div style={{ x: w2x }} className="absolute left-[-4%] right-[-4%] top-[16px]">
                <svg viewBox="0 0 1440 105" className="w-full h-[102px]" preserveAspectRatio="none">
                  <path
                    d="M0 58 C158 35 320 71 466 56 C653 37 795 75 980 55 C1148 38 1298 65 1440 49 L1440 105 L0 105Z"
                    fill="#c16a36"
                    opacity="0.9"
                  />
                </svg>
              </motion.div>
              <motion.div style={{ x: w3x }} className="absolute left-[-4%] right-[-4%] top-[34px]">
                <svg viewBox="0 0 1440 138" className="w-full h-[40vh]" preserveAspectRatio="none">
                  <defs>
                    <linearGradient id="w3g" x1="0" x2="0" y1="0" y2="1">
                      <motion.stop offset="0%" stopColor={w3ColorStart} />
                      <motion.stop offset="100%" stopColor={w3ColorEnd} />
                    </linearGradient>
                  </defs>
                  <path
                    d="M0 47 C165 23 330 60 500 45 C700 24 845 68 1033 46 C1187 29 1315 55 1440 38 L1440 138 L0 138Z"
                    fill="url(#w3g)"
                  />
                </svg>
              </motion.div>
              <motion.div style={{ x: w4x }} className="absolute left-[-4%] right-[-4%] top-[64px]">
                <svg viewBox="0 0 1440 190" className="w-full h-[50vh]" preserveAspectRatio="none">
                  <defs>
                    <linearGradient id="w4g" x1="0" x2="0" y1="0" y2="1">
                      <motion.stop offset="0%" stopColor={w4ColorStart} />
                      <motion.stop offset="100%" stopColor={w4ColorEnd} />
                    </linearGradient>
                  </defs>
                  <path
                    d="M0 34 C170 13 320 46 500 28 C700 8 830 44 1038 28 C1190 13 1318 34 1440 18 L1440 190 L0 190Z"
                    fill="url(#w4g)"
                  />
                </svg>
              </motion.div>
            </div>
          </div>
        </motion.div>

        {/* Ocean submersion color overlay */}
        <motion.div
          className="absolute inset-0 pointer-events-none"
          style={{
            opacity: waterDepthTint,
            background:
              "linear-gradient(180deg, rgba(5,18,33,0.0) 39%, rgba(5,18,33,0.74) 63%, rgba(2,9,16,1) 100%)",
          }}
        />

        {/* Wave glows */}
        <BioluminescentField progress={smoothProgress} />

        {/* Shoreline coastal cliff */}
        <motion.div
          className="absolute left-0 bottom-0 w-[54%] md:w-[43%] lg:w-[40%] pointer-events-none"
          style={{ x: landX, scale: landScale, transformOrigin: "bottom left" }}
        >
          <svg viewBox="0 0 720 640" className="w-full h-[62vh] md:h-[71vh] block" preserveAspectRatio="none">
            <defs>
              <linearGradient id="cliffShade" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor="#e7caa7" />
                <stop offset="38%" stopColor="#d29f73" />
                <stop offset="100%" stopColor="#ad6d3d" />
              </linearGradient>
              <linearGradient id="sandShade" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor="#f4e3cf" />
                <stop offset="100%" stopColor="#dfba95" />
              </linearGradient>
            </defs>
            <path
              d="M0 196 C58 183 122 156 180 160 C233 164 268 188 315 178 C362 166 401 130 447 138 C496 147 541 185 578 170 C615 156 657 119 720 120 L720 640 L0 640Z"
              fill="url(#cliffShade)"
            />
            <path
              d="M0 196 C58 183 122 156 180 160 C233 164 268 188 315 178 C362 166 401 130 447 138 C496 147 541 185 578 170 C615 156 657 119 720 120 L720 156 C658 155 610 178 570 191 C525 206 484 175 432 168 C385 161 343 198 294 204 C243 212 188 188 135 197 C84 206 37 219 0 225Z"
              fill="#cf9a6b"
              opacity="0.95"
            />
            <path
              d="M0 432 C74 409 154 388 235 401 C309 413 372 438 440 425 C510 411 569 373 647 385 C676 389 700 398 720 405 L720 640 L0 640Z"
              fill="url(#sandShade)"
            />
            <path
              d="M0 492 C96 470 184 461 268 471 C347 480 411 498 481 485 C545 475 598 449 672 454 C695 455 710 459 720 462 L720 640 L0 640Z"
              fill="#d8ae86"
              opacity="0.95"
            />
            <path
              d="M0 487 C74 466 146 457 225 466 C306 475 379 492 455 480 C527 469 592 444 668 449 C695 451 710 454 720 457 L720 471 C710 468 693 464 667 463 C594 458 528 482 456 493 C381 505 307 489 226 480 C147 471 74 479 0 501Z"
              fill="#f3e9db"
              opacity="0.95"
            />
            <g opacity="0.20" stroke="#93613b" strokeWidth="1.9" fill="none">
              <path d="M116 192 C111 261 125 315 107 397" />
              <path d="M258 181 C251 236 267 296 244 371" />
              <path d="M387 156 C379 217 391 268 367 352" />
              <path d="M517 166 C509 219 522 278 500 346" />
            </g>
            <g opacity="0.34" stroke="#b77c4e" strokeWidth="1.25">
              <path d="M84 196 L80 182 M84 196 L90 181 M83 196 L82 178" />
              <path d="M212 173 L209 159 M213 174 L217 158" />
              <path d="M338 182 L335 168 M338 182 L343 166" />
              <path d="M467 152 L464 136 M466 152 L472 137" />
              <path d="M594 168 L590 152 M594 168 L599 151" />
            </g>
          </svg>
        </motion.div>

        {/* Ambient border vignette lighting */}
        <motion.div
          className="absolute inset-0 pointer-events-none"
          style={{
            opacity: vignette,
            background: "radial-gradient(1200px 620px at 74% 46%, rgba(0,0,0,0) 36%, rgba(1,9,18,0.52) 100%)",
          }}
        />

        {/* STAGE TEXT LAYERS */}
        <div className="absolute inset-0 flex items-center justify-center px-6 md:px-10 pointer-events-none">
          <div className="w-full max-w-4xl mx-auto text-center flex flex-col justify-center items-center pointer-events-none">
            <div className="relative min-h-[380px] md:min-h-[410px] w-full flex items-center justify-center pointer-events-none">
              {/* Phase 1: Golden Coast */}
              <motion.div
                style={{ y: copyY, opacity: copyOpacityPhase1 }}
                className="absolute inset-0 flex flex-col justify-center items-center text-center pointer-events-auto"
              >
                <div className="inline-flex items-center gap-2 text-[11.5px] uppercase tracking-[0.18em] text-[#714426] mb-6">
                  <span className="w-6 h-px bg-[#b86e3d]"></span>
                  Voice AI / Resonix
                </div>
                <h1 className="font-display font-fraunces text-[52px] md:text-[76px] lg:text-[88px] leading-[0.9] tracking-[-0.035em] text-[#271714] text-center">
                  Voice AI That Sounds<br />Impossibly <em className="font-display font-[550] not-italic text-[#b75421]">Real.</em>
                </h1>
                <p className="mt-6 md:mt-8 max-w-[620px] text-[17px] md:text-[19.5px] leading-relaxed text-[#4a3020]/90 text-center">
                  Generate, clone, and stream lifelike voices at scale. The most powerful voice platform for developers, creators, and businesses worldwide.
                </p>
                <div className="mt-8 flex flex-wrap justify-center gap-3">
                  <Link
                    href={signupUrl}
                    className="px-6 py-3.5 rounded-full bg-[#241610] text-[#fbeee1] text-[14px] font-bold hover:bg-black transition-all shadow-[0_8px_30px_rgba(37,22,9,0.25)]"
                  >
                    Start Building Free
                  </Link>
                  <a
                    href="#playground"
                    className="px-6 py-3.5 rounded-full border border-[#c98b62]/80 text-[#40281a] text-[14px] font-bold bg-[#f7e7d6]/70 backdrop-blur hover:bg-[#f4dfca] transition-colors"
                  >
                    Hear the Difference
                  </a>
                </div>
                {/* High contrast glassmorphic pill badge for metrics */}
                <div className="mt-8 flex flex-wrap items-center gap-4 px-4 py-2.5 rounded-full bg-[#fcf5eb]/60 backdrop-blur-sm border border-[#ead3bc]/70 text-xs sm:text-[12.7px] text-[#714426] font-bold shadow-sm">
                  <span>↓ Scroll to dive</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-[#b86e3d]/50"></span>
                  <span>&lt;100ms latency</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-[#b86e3d]/50"></span>
                  <span>99.9% uptime</span>
                </div>
              </motion.div>

              {/* Phase 2: The Tide */}
              <motion.div
                style={{ opacity: copy2Opacity }}
                className="absolute inset-0 flex flex-col justify-center items-center text-center pointer-events-none"
              >
                <div className="text-[11.5px] uppercase tracking-[0.19em] text-[#f0b990] mb-4">Native Speech-to-Speech</div>
                <h2 className="font-display font-fraunces text-[48px] md:text-[68px] leading-[0.95] tracking-[-0.032em] text-[#fde9d7] text-center">
                  Robotic IVRs<br />get washed out.
                </h2>
                <p className="mt-5 max-w-[540px] text-[17px] sm:text-[17.8px] text-[#f3d4bc]/85 leading-relaxed text-center">
                  Customers can hear the difference. Resonix holds cadence, breath, and emotion naturally across all 50+ supported languages.
                </p>
              </motion.div>

              {/* Phase 3: Deep */}
              <motion.div
                style={{ opacity: copy3Opacity }}
                className="absolute inset-0 flex flex-col justify-center items-center text-center pointer-events-auto"
              >
                <div className="text-[11px] uppercase tracking-[0.22em] text-[#87d7f3] mb-4">Developer-First Engine</div>
                <h2 className="font-display font-fraunces text-[48px] md:text-[68px] leading-[0.95] tracking-[-0.03em] text-[#eaf7ff] text-center">
                  The voice layer<br />for the internet.
                </h2>
                <p className="mt-5 max-w-[540px] text-[16px] sm:text-[16.9px] text-[#b7d7ea]/90 leading-relaxed text-center">
                  Switched from ElevenLabs. Better quality, 3x cheaper. Integrate voice into your application in minutes with WebRTC, SIP, or phone numbers.
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-2 text-[11px] sm:text-[11.6px] text-[#a4d5e8]">
                  <span className="px-3 py-1.5 rounded-full bg-white/[0.063] border border-white/[0.13]">
                    Voice cloning
                  </span>
                  <span className="px-3 py-1.5 rounded-full bg-white/[0.063] border border-white/[0.13]">
                    Real-time Streaming
                  </span>
                  <span className="px-3 py-1.5 rounded-full bg-white/[0.063] border border-white/[0.13]">
                    Multi-Model Engine
                  </span>
                </div>
              </motion.div>
            </div>
          </div>
        </div>

        {/* Scroll indicator overlay */}
        <motion.div
          style={{ opacity: scrollIndicatorOpacity }}
          className="absolute bottom-7 left-1/2 -translate-x-1/2 text-[11.2px] tracking-wide pointer-events-none"
        >
          <div className="flex flex-col items-center gap-2">
            <span className="px-3 py-1.5 rounded-full bg-[#fcf5eb]/70 backdrop-blur-sm border border-[#ead3bc]/70 text-[#714426] font-bold shadow-sm">
              Scroll — Coast → Deep
            </span>
            <div className="w-[1px] h-10 bg-gradient-to-b from-[#b86e3d]/80 to-transparent" />
          </div>
        </motion.div>

        {/* Bottom backdrop fade */}
        <div
          className="absolute bottom-0 left-0 right-0 h-28 pointer-events-none"
          style={{
            background: "linear-gradient(180deg, rgba(2,9,16,0) 0%, #f6efe5 88%)",
          }}
        />
      </div>
    </div>
  );
}

function CloudBlob({ w = 200 }: { w?: number }) {
  return (
    <svg width={w} height={w * 0.45} viewBox="0 0 340 160" fill="none" aria-hidden>
      <g filter="url(#cblur)">
        <ellipse cx="92" cy="92" rx="74" ry="33" fill="#fff6ea" />
        <ellipse cx="170" cy="78" rx="94" ry="41" fill="#fff6ea" />
        <ellipse cx="249" cy="95" rx="68" ry="30" fill="#fff6ea" />
      </g>
      <defs>
        <filter id="cblur">
          <feGaussianBlur stdDeviation="11" />
        </filter>
      </defs>
    </svg>
  );
}

function BioluminescentField({ progress }: { progress: MotionValue<number> }) {
  const opacity = useTransform(progress, [0.49, 0.74], [0, 1]);

  return (
    <motion.div style={{ opacity }} className="absolute inset-0 pointer-events-none">
      <svg className="absolute inset-0 w-full h-full opacity-[0.93]" viewBox="0 0 1440 900" preserveAspectRatio="none">
        <defs>
          <linearGradient id="bioStroke" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0%" stopColor="#7ef3e9" stopOpacity="0" />
            <stop offset="21%" stopColor="#7ef3e9" stopOpacity="0.9" />
            <stop offset="55%" stopColor="#7daffc" stopOpacity="0.93" />
            <stop offset="82%" stopColor="#87f1ff" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#7ef3e9" stopOpacity="0" />
          </linearGradient>
          <filter id="bioGlow">
            <feGaussianBlur stdDeviation="2.2" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        {[
          "M-40 540 C280 498 520 599 750 538 C1030 468 1230 564 1480 502",
          "M-40 601 C270 558 590 638 820 595 C1110 545 1265 611 1480 568",
          "M-40 667 C260 618 560 698 842 648 C1102 602 1275 671 1480 626",
          "M-40 726 C330 682 620 745 910 704 C1174 667 1290 724 1480 687",
        ].map((d, i) => (
          <g key={i} opacity={0.72 - i * 0.09} filter="url(#bioGlow)">
            <path d={d} fill="none" stroke="url(#bioStroke)" strokeWidth={1.9 - i * 0.16} />
            <circle r={2.8 - i * 0.39} fill="#bdfdff">
              <animateMotion dur={`${14 + i * 2.3}s`} repeatCount="indefinite" rotate="auto">
                <mpath href={`#bio${i}`} />
              </animateMotion>
            </circle>
            <path id={`bio${i}`} d={d} fill="none" />
          </g>
        ))}
      </svg>
      <div
        className="absolute inset-0"
        style={{ background: "radial-gradient(900px 420px at 70% 62%, rgba(58,214,244,0.065), transparent 70%)" }}
      />
    </motion.div>
  );
}
