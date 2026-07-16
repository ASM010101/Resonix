import { useRef, useState, useEffect, useMemo } from 'react';
import { motion, useScroll, useTransform, useSpring, AnimatePresence } from 'framer-motion';

const cn = (...classes: (string | boolean | undefined | null)[]) => classes.filter(Boolean).join(' ');

// --- Coastal Scroll Theater ---
const CoastalScrollTheater = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"]
  });

  const smoothProgress = useSpring(scrollYProgress, { stiffness: 80, damping: 30, mass: 0.4 });

  // Theatrical phases 0 -> 1
  const skyTop = useTransform(smoothProgress, [0, 0.38, 0.68, 1], ["#fde8c8", "#f7aa73", "#142a47", "#04111e"]);
  const skyBottom = useTransform(smoothProgress, [0, 0.38, 0.68, 1], ["#f9c68b", "#e86d44", "#0a1c31", "#020910"]);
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

  const heroCardY = useTransform(smoothProgress, [0, 0.45], ["0px", "-62px"]);
  const heroCardScale = useTransform(smoothProgress, [0, 0.45], [1, 0.985]);

  // Wave parallax speeds
  const w1x = useTransform(smoothProgress, [0, 1], ["-2%", "3%"]);
  const w2x = useTransform(smoothProgress, [0, 1], ["1%", "-4.5%"]);
  const w3x = useTransform(smoothProgress, [0, 1], ["-1.5%", "2.8%"]);
  const w4x = useTransform(smoothProgress, [0, 1], ["2%", "-2%"]);

  return (
    <div ref={containerRef} className="relative w-full" style={{ height: '325vh' }}>
      <div className="sticky top-0 w-full h-screen overflow-hidden">
        {/* SKY */}
        <motion.div className="absolute inset-0" style={{
          background: useTransform(
            [skyTop, skyBottom],
            ([t, b]) => `linear-gradient(180deg, ${t} 0%, ${b} 68%, #061624 100%)`
          )
        }} />

        {/* Subtle grain */}
        <div className="absolute inset-0 opacity-[0.065] mix-blend-multiply pointer-events-none" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.82' numOctaves='4'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`
        }} />

        {/* Sun */}
        <motion.div
          className="absolute left-[73%] -translate-x-1/2"
          style={{ top: sunY, opacity: sunOpacity, scale: sunScale }}
        >
          <div className="relative">
            <div className="w-[120px] h-[120px] md:w-[168px] md:h-[168px] rounded-full"
              style={{
                background: 'radial-gradient(circle at 38% 36%, #fff4e2 0%, #ffd4a4 28%, #ff8b43 58%, #ff5b22 100%)',
                boxShadow: '0 12px 80px rgba(255,119,45,0.52), 0 0 140px rgba(255,197,125,0.34)'
              }}
            />
            <div className="absolute inset-[-34px] rounded-full blur-3xl opacity-75" style={{ background: 'radial-gradient(circle, rgba(255,174,93,0.44) 0%, rgba(255,117,34,0.0) 72%)' }} />
          </div>
        </motion.div>

        {/* Moon */}
        <motion.div
          className="absolute left-[78%] -translate-x-1/2 top-[21%]"
          style={{ opacity: moonOpacity }}
        >
          <div className="w-[68px] h-[68px] rounded-full bg-[#dfefff] shadow-[0_0_58px_rgba(210,237,255,0.39)] relative overflow-hidden">
            <div className="absolute w-[18px] h-[18px] bg-[#c1d9e9]/50 rounded-full top-[18px] left-[17px]"></div>
            <div className="absolute w-[10px] h-[10px] bg-[#bfd6e6]/42 rounded-full top-[38px] left-[34px]"></div>
          </div>
        </motion.div>

        {/* Soft clouds */}
        <motion.div className="absolute left-[12%] top-[18%] opacity-[.78]" style={{ x: cloud1X }}>
          <CloudBlob w={230} />
        </motion.div>
        <motion.div className="absolute right-[13%] top-[27%] opacity-[.56]" style={{ x: cloud2X }}>
          <CloudBlob w={180} />
        </motion.div>

        {/* Distant haze / mountains */}
        <div className="absolute left-0 right-0" style={{ top: '41.5%' }}>
          <svg viewBox="0 0 1440 120" className="w-full h-[112px] opacity-[0.55]" preserveAspectRatio="none">
            <path d="M0 95 C220 58 380 78 560 60 C730 39 840 78 1020 61 C1180 46 1320 64 1440 45 L1440 120 L0 120Z" fill="#e9b98c" opacity=".55"/>
          </svg>
        </div>

        {/* OCEAN HORIZON LINE */}
        <motion.div className="absolute inset-x-0" style={{ top: horizonY }}>
          <div className="relative w-full">
            {/* water glint */}
            <motion.div style={{ opacity: oceanGlow }} className="absolute left-0 right-0 h-[160px] -top-[60px] pointer-events-none">
              <div className="h-full w-full" style={{
                background: 'linear-gradient(180deg, rgba(255,210,160,0.31) 0%, rgba(255,163,102,0.15) 29%, rgba(12,89,112,0.0) 100%)'
              }} />
            </motion.div>

            {/* Wave stacks */}
            <div className="relative">
              <motion.div style={{ x: w1x }} className="absolute left-[-4%] right-[-4%] top-[-14px]">
                <svg viewBox="0 0 1440 95" className="w-full h-[90px]" preserveAspectRatio="none">
                  <path d="M0 44 C160 22 300 62 460 44 C640 23 760 60 920 45 C1095 29 1252 60 1440 33 L1440 95 L0 95Z"
                    fill="#d07c48" opacity="0.73"/>
                </svg>
              </motion.div>
              <motion.div style={{ x: w2x }} className="absolute left-[-4%] right-[-4%] top-[16px]">
                <svg viewBox="0 0 1440 105" className="w-full h-[102px]" preserveAspectRatio="none">
                  <path d="M0 58 C158 35 320 71 466 56 C653 37 795 75 980 55 C1148 38 1298 65 1440 49 L1440 105 L0 105Z"
                    fill="#c16a36" opacity="0.9"/>
                </svg>
              </motion.div>
              <motion.div style={{ x: w3x }} className="absolute left-[-4%] right-[-4%] top-[34px]">
                <svg viewBox="0 0 1440 138" className="w-full h-[138px]" preserveAspectRatio="none">
                  <defs>
                    <linearGradient id="w3g" x1="0" x2="0" y1="0" y2="1">
                      <stop offset="0%" stopColor="#1b4962" />
                      <stop offset="100%" stopColor="#0d2538" />
                    </linearGradient>
                  </defs>
                  <path d="M0 47 C165 23 330 60 500 45 C700 24 845 68 1033 46 C1187 29 1315 55 1440 38 L1440 138 L0 138Z"
                    fill="url(#w3g)"/>
                </svg>
              </motion.div>
              <motion.div style={{ x: w4x }} className="absolute left-[-4%] right-[-4%] top-[64px]">
                <svg viewBox="0 0 1440 190" className="w-full h-[200px]" preserveAspectRatio="none">
                  <defs>
                    <linearGradient id="w4g" x1="0" x2="0" y1="0" y2="1">
                      <stop offset="0%" stopColor="#17445d" />
                      <stop offset="100%" stopColor="#081826" />
                    </linearGradient>
                  </defs>
                  <path d="M0 34 C170 13 320 46 500 28 C700 8 830 44 1038 28 C1190 13 1318 34 1440 18 L1440 190 L0 190Z"
                    fill="url(#w4g)"/>
                </svg>
              </motion.div>
            </div>
          </div>
        </motion.div>

        {/* Deep ocean fade up (for submersion) */}
        <motion.div className="absolute inset-0 pointer-events-none"
          style={{ opacity: waterDepthTint, background: 'linear-gradient(180deg, rgba(5,18,33,0.0) 39%, rgba(5,18,33,0.74) 63%, rgba(2,9,16,1) 100%)' }}
        />

        {/* Bioluminescent voice threads - appear under */}
        <BioluminescentField progress={smoothProgress} />

        {/* LAND MASS - left coastal cliff */}
        <motion.div className="absolute left-0 bottom-0 w-[54%] md:w-[43%] lg:w-[40%]" style={{ x: landX, scale: landScale, transformOrigin: 'bottom left' }}>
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
            {/* cliff face */}
            <path d="M0 196 C58 183 122 156 180 160 C233 164 268 188 315 178 C362 166 401 130 447 138 C496 147 541 185 578 170 C615 156 657 119 720 120 L720 640 L0 640Z" fill="url(#cliffShade)" />
            {/* cliff top grass/texture */}
            <path d="M0 196 C58 183 122 156 180 160 C233 164 268 188 315 178 C362 166 401 130 447 138 C496 147 541 185 578 170 C615 156 657 119 720 120 L720 156 C658 155 610 178 570 191 C525 206 484 175 432 168 C385 161 343 198 294 204 C243 212 188 188 135 197 C84 206 37 219 0 225Z" fill="#cf9a6b" opacity="0.95" />
            {/* Beach sweep */}
            <path d="M0 432 C74 409 154 388 235 401 C309 413 372 438 440 425 C510 411 569 373 647 385 C676 389 700 398 720 405 L720 640 L0 640Z" fill="url(#sandShade)" />
            {/* Wet sand */}
            <path d="M0 492 C96 470 184 461 268 471 C347 480 411 498 481 485 C545 475 598 449 672 454 C695 455 710 459 720 462 L720 640 L0 640Z" fill="#d8ae86" opacity="0.95" />
            {/* Foam line */}
            <path d="M0 487 C74 466 146 457 225 466 C306 475 379 492 455 480 C527 469 592 444 668 449 C695 451 710 454 720 457 L720 471 C710 468 693 464 667 463 C594 458 528 482 456 493 C381 505 307 489 226 480 C147 471 74 479 0 501Z" fill="#f3e9db" opacity="0.95"/>
            {/* Cliff shading ribs */}
            <g opacity="0.20" stroke="#93613b" strokeWidth="1.9" fill="none">
              <path d="M116 192 C111 261 125 315 107 397" />
              <path d="M258 181 C251 236 267 296 244 371" />
              <path d="M387 156 C379 217 391 268 367 352" />
              <path d="M517 166 C509 219 522 278 500 346" />
            </g>
            {/* sparse coastal grass */}
            <g opacity="0.34" stroke="#b77c4e" strokeWidth="1.25">
              <path d="M84 196 L80 182 M84 196 L90 181 M83 196 L82 178" />
              <path d="M212 173 L209 159 M213 174 L217 158" />
              <path d="M338 182 L335 168 M338 182 L343 166" />
              <path d="M467 152 L464 136 M466 152 L472 137" />
              <path d="M594 168 L590 152 M594 168 L599 151" />
            </g>
          </svg>
        </motion.div>

        {/* Vignette / dusk overlay */}
        <motion.div className="absolute inset-0 pointer-events-none" style={{
          opacity: vignette,
          background: 'radial-gradient(1200px 620px at 74% 46%, rgba(0,0,0,0) 36%, rgba(1,9,18,0.52) 100%)'
        }} />

        {/* CENTER STAGE COPY / UI */}
        <div className="absolute inset-0 flex items-center justify-center px-6 md:px-10">
          <div className="w-full max-w-6xl mx-auto">
            <div className="grid lg:grid-cols-[1.18fr_0.82fr] gap-12 lg:gap-14 items-center">
              {/* Left copy */}
              <div className="relative min-h-[380px] md:min-h-[410px] flex items-center">
                {/* Phase 1: Golden Coast */}
                <motion.div style={{ y: copyY, opacity: copyOpacityPhase1 }} className="absolute inset-0 flex flex-col justify-center">
                  <div className="inline-flex items-center gap-2 text-[11.5px] uppercase tracking-[0.18em] text-[#714426] mb-6">
                    <span className="w-6 h-px bg-[#b86e3d]"></span>
                    Voice AI / Resonix
                  </div>
                  <h1 className="font-display text-[54px] md:text-[86px] lg:text-[98px] leading-[0.86] tracking-[-0.035em] text-[#271714]">
                    Voices that<br/>feel
                    <em className="font-display font-[550] not-italic text-[#b75421]"> alive.</em>
                  </h1>
                  <p className="mt-6 md:mt-8 max-w-[500px] text-[17px] md:text-[19.5px] leading-relaxed text-[#4a3020]/90">
                    Resonix is the voice layer for product teams. Human-grade speech, real-time conversation, in 42 languages. Ship in an afternoon.
                  </p>
                  <div className="mt-7 flex flex-wrap gap-3">
                    <a href="#playground" className="px-5 py-3 rounded-full bg-[#241610] text-[#fbeee1] text-[13.8px] font-medium hover:bg-black transition-colors shadow-[0_8px_30px_rgba(37,22,9,0.25)]">Try a live call</a>
                    <a href="#features" className="px-5 py-3 rounded-full border border-[#c98b62]/80 text-[#40281a] text-[13.8px] font-medium bg-[#f7e7d6]/70 backdrop-blur hover:bg-[#f4dfca] transition-colors">See the API</a>
                  </div>
                  <div className="mt-8 flex items-center gap-7 text-[12.7px] text-[#5a3b28]">
                    <span>↓ Scroll to dive</span>
                    <span className="opacity-70">·</span>
                    <span><b className="font-semibold text-[#2a1810]">312 ms</b> median latency</span>
                  </div>
                </motion.div>

                {/* Phase 2: The Tide */}
                <motion.div style={{ opacity: copy2Opacity }} className="absolute inset-0 flex flex-col justify-center">
                  <div className="text-[11.5px] uppercase tracking-[0.19em] text-[#f0b990] mb-4">The tide turns</div>
                  <h2 className="font-display text-[52px] md:text-[74px] leading-[0.92] tracking-[-0.032em] text-[#fde9d7]">
                    Robotic IVRs<br/>get washed out.
                  </h2>
                  <p className="mt-5 max-w-[470px] text-[17.8px] text-[#f3d4bc]/85 leading-relaxed">
                    Customers can hear the difference. Resonix holds cadence, breath, emotion — and never cuts them off.
                  </p>
                </motion.div>

                {/* Phase 3: Deep */}
                <motion.div style={{ opacity: copy3Opacity }} className="absolute inset-0 flex flex-col justify-center">
                  <div className="text-[11px] uppercase tracking-[0.22em] text-[#87d7f3] mb-4">Sub-surface · v2.1</div>
                  <h2 className="font-display text-[52px] md:text-[76px] leading-[0.90] tracking-[-0.03em] text-[#eaf7ff]">
                    The voice layer<br/>for the internet.
                  </h2>
                  <p className="mt-5 max-w-[470px] text-[16.9px] text-[#b7d7ea]/90 leading-relaxed">
                    Streaming Speech-to-Speech. Fine-grain style control. 11,400 concurrent calls. Zero hallucinations in dialogue.
                  </p>
                  <div className="mt-6 flex flex-wrap gap-2 text-[11.6px] text-[#a4d5e8]">
                    <span className="px-3 py-1.5 rounded-full bg-white/[0.063] border border-white/[0.13]">Turn-taking model</span>
                    <span className="px-3 py-1.5 rounded-full bg-white/[0.063] border border-white/[0.13]">Barge-in</span>
                    <span className="px-3 py-1.5 rounded-full bg-white/[0.063] border border-white/[0.13]">SSML + EmoTags</span>
                  </div>
                </motion.div>
              </div>

              {/* Right: Resonix console card */}
              <motion.div style={{ y: heroCardY, scale: heroCardScale }} className="hidden lg:block">
                <ResonixConsoleCard progress={smoothProgress} />
              </motion.div>
            </div>
          </div>
        </div>

        {/* Scroll indicator */}
        <motion.div style={{ opacity: useTransform(smoothProgress, [0, 0.18], [1, 0]) }} className="absolute bottom-7 left-1/2 -translate-x-1/2 text-[#5a3220] text-[11.2px] tracking-wide">
          <div className="flex flex-col items-center gap-2">
            <span className="opacity-85">Scroll — Coast → Deep</span>
            <div className="w-[1px] h-10 bg-gradient-to-b from-[#a55a30]/80 to-transparent" />
          </div>
        </motion.div>

        {/* Bottom fade to page */}
        <div className="absolute bottom-0 left-0 right-0 h-28 pointer-events-none" style={{
          background: 'linear-gradient(180deg, rgba(2,9,16,0) 0%, #f6efe5 88%)'
        }} />
      </div>
    </div>
  );
};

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
  )
}

function ResonixConsoleCard({ progress }: { progress: any }) {
  const glow = useTransform(progress, [0.34, 0.9], [0, 1]);
  return (
    <div className="relative">
      <div className="rounded-[28px] border border-[#ead3bc] bg-[#fcf5eb]/90 backdrop-blur-xl shadow-[0_34px_90px_rgba(96,48,16,0.17)] overflow-hidden">
        <div className="px-6 pt-5 pb-4 border-b border-[#e8cfb8] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-[#241610] text-[#f7e4cf] flex items-center justify-center text-[12.7px] font-medium">Rx</div>
            <div>
              <div className="text-[13.2px] font-[550] text-[#24170f] tracking-tight">Resonix Call Lab</div>
              <div className="text-[11.6px] text-[#7e5440]">live • us-east • 28ms</div>
            </div>
          </div>
          <div className="text-[11px] text-[#99674b]">v2.1 • s2s</div>
        </div>

        <div className="px-6 pt-5">
          <div className="text-[11.2px] uppercase tracking-wider text-[#aa6947]">Now speaking</div>
          <div className="mt-1 text-[20.4px] font-[590] text-[#26180f]">Mira — Warm EN • Casual</div>

          {/* Waveform */}
          <div className="mt-5 h-[88px] rounded-[18px] bg-[#f3e0cb] border border-[#e2c3a5] relative overflow-hidden">
            <VoiceBars />
            <motion.div style={{ opacity: glow }} className="absolute inset-0 bg-[radial-gradient(480px_180px_at_70%_40%,rgba(107,217,255,0.14),transparent_72%)]" />
          </div>

          <div className="mt-4 text-[13.2px] leading-relaxed text-[#503124]">
            “Hey — I’m Mira from Resonix. I can hear you clearly. Want me to try a different accent or speed?”
          </div>

          <div className="mt-5 grid grid-cols-3 gap-2 text-[11.3px]">
            {[
              ['Latency','312 ms'],
              ['Interrupts','Yes'],
              ['Languages','42'],
            ].map(([k,v])=>(
              <div key={k} className="rounded-xl bg-[#f2e0cb] border border-[#e1c1a3] px-3 py-2.5">
                <div className="text-[#8e5e41]">{k}</div>
                <div className="text-[#23130c] font-[590]">{v}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="px-6 py-4 mt-4 border-t border-[#e8cfb8] bg-[#f8e8d7]/95 flex items-center justify-between">
          <div className="text-[12.25px] text-[#67402c]">Press <kbd className="px-1.5 py-0.5 rounded bg-white/70 border border-[#deb698] text-[11px]">Space</kbd> to talk</div>
          <button className="px-3.5 py-2 rounded-full bg-[#22150f] text-[#f7e5d1] text-[12.5px]">Start call</button>
        </div>
      </div>
      <div className="absolute -inset-6 -z-10 rounded-[42px] blur-[54px] opacity-[.18]" style={{background:'radial-gradient(600px 220px at 60% 50%, #ff9655, transparent 70%)'}} />
    </div>
  );
}

function VoiceBars() {
  const bars = useMemo(() => Array.from({length: 64}, (_,i)=> 0.26 + Math.sin(i*0.73)*0.16 + Math.random()*0.22 ),[]);
  return (
    <div className="absolute inset-0 flex items-center px-5 gap-[5px]">
      {bars.map((h, i)=>(
        <div key={i} className="flex-1 h-[42px] relative">
          <div className="absolute bottom-1/2 left-1/2 w-[2.35px] -translate-x-1/2 rounded-full bg-[#c27646]/85"
            style={{
              height: `${Math.max(5, h*84)}px`,
              opacity: 0.82
            }}
          />
          <div className="absolute top-1/2 left-1/2 w-[2.35px] -translate-x-1/2 rounded-full bg-[#a4562c]/80"
            style={{
              height: `${Math.max(4, h*62)}px`,
              opacity: 0.72
            }}
          />
        </div>
      ))}
    </div>
  )
}

function BioluminescentField({ progress }: { progress: any }) {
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
            <feGaussianBlur stdDeviation="2.2" result="b"/>
            <feMerge>
              <feMergeNode in="b"/>
              <feMergeNode in="SourceGraphic"/>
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
            <path d={d} fill="none" stroke="url(#bioStroke)" strokeWidth={1.9 - i*0.16} />
            {/* traveling spark */}
            <circle r={2.8 - i*0.39} fill="#bdfdff">
              <animateMotion dur={`${14 + i*2.3}s`} repeatCount="indefinite" rotate="auto">
                <mpath href={`#bio${i}`} />
              </animateMotion>
            </circle>
            <path id={`bio${i}`} d={d} fill="none" />
          </g>
        ))}
      </svg>
      <div className="absolute inset-0" style={{background: 'radial-gradient(900px 420px at 70% 62%, rgba(58,214,244,0.065), transparent 70%)'}}/>
    </motion.div>
  )
}

// ---------------- App ----------------

export default function App() {
  useEffect(() => {
    document.documentElement.style.scrollBehavior = 'smooth';
  }, []);

  return (
    <div className="min-h-screen bg-[#f6efe5] text-[#201610] antialiased overflow-x-clip" style={{ fontFamily: ` "Instrument Sans", ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, "Helvetica Neue", Arial, "Noto Sans", "Apple Color Emoji", "Segoe UI Emoji"` }}>
      <style>{`
@import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400..700;1,9..144,400..700&family=Instrument+Sans:ital,wght@0,400..700;1,400..700&display=swap');
.font-display { font-family: "Fraunces", ui-serif, Georgia, Cambria, "Times New Roman", Times, serif; }
::selection { background: #ffcfad; color: #23140c; }
html, body { background: #f6efe5; }
      `}</style>

      <Nav />
      <CoastalScrollTheater />

      {/* Logo bar */}
      <section className="relative z-10 bg-[#f6efe5] border-y border-[#e5cfb8]">
        <div className="max-w-6xl mx-auto px-6 md:px-10 py-8 md:py-10 flex flex-wrap items-center gap-x-10 gap-y-4 text-[12.5px] text-[#7b533d]">
          <span className="uppercase tracking-widest text-[11px] text-[#a56c49]">Trusted by voice teams at</span>
          <div className="flex flex-wrap gap-x-9 gap-y-2 font-[580] text-[#332118]">
            <span>Aether Health</span>
            <span>Seaside CRM</span>
            <span>Callio</span>
            <span>Loomline</span>
            <span>Northbay</span>
            <span>Harbor Bank</span>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="relative bg-[#f6efe5]">
        <div className="max-w-6xl mx-auto px-6 md:px-10 py-[92px] md:py-[120px]">
          <div className="max-w-[640px]">
            <div className="text-[11.6px] uppercase tracking-[0.19em] text-[#b4683d]">Ocean-built</div>
            <h2 className="font-display text-[42px] md:text-[59px] leading-[0.97] tracking-[-0.028em] mt-3 text-[#231811]">A voice stack that feels like water.</h2>
            <p className="mt-4 text-[17.6px] leading-relaxed text-[#5a3c28]">No stitching ASR + LLM + TTS. Resonix is native Speech-to-Speech. Lower latency, perfect turn-taking, real emotion.</p>
          </div>

          <div className="mt-12 grid md:grid-cols-2 lg:grid-cols-4 gap-[18px]">
            {[
              { k: 'Echo', t: 'Human timbre', d: '48kHz neural voices you can direct — warmth, breath, pacing. 42 languages, 190 accents.', badge:'48 kHz' },
              { k: 'Current', t: 'True real-time', d: '312ms median end-to-end. Interrupts handled in 91ms with natural recovery.', badge:'<320ms' },
              { k: 'Tide', t: 'Scale to millions', d: 'Global edge inference. 11k concurrent / region. Usage-based egress.', badge:'11.4k cc' },
              { k: 'Depth', t: 'Emotion control', d: 'SSML + EmoTags. Laughs, hesitates, sighs — on cue. No uncanny valley.', badge:'SSML' },
            ].map(f => (
              <div key={f.k} className="rounded-[24px] border border-[#e2c6aa] bg-gradient-to-b from-[#fbf3e8] to-[#f4e0c9] p-[22px] min-h-[248px] flex flex-col">
                <div className="text-[11.1px] uppercase tracking-wider text-[#a8643b]">{f.k}</div>
                <div className="mt-2 text-[21px] font-[620] tracking-tight text-[#24160e]">{f.t}</div>
                <p className="mt-3 text-[14.35px] leading-relaxed text-[#5b3b28] flex-1">{f.d}</p>
                <div className="mt-4 inline-flex self-start text-[11.45px] px-2.5 py-1.5 rounded-full bg-[#f9e8d4] border border-[#e3bf9f] text-[#7a462b]">{f.badge}</div>
              </div>
            ))}
          </div>

          <div className="mt-10 grid md:grid-cols-3 gap-[18px] text-[13.9px] text-[#5b3b28]">
            <div className="rounded-[18px] border border-[#e2c6aa] bg-[#fbf3e8] px-5 py-4">SIP / PSTN bridge — bring your own number</div>
            <div className="rounded-[18px] border border-[#e2c6aa] bg-[#fbf3e8] px-5 py-4">HIPAA + SOC 2 • On-prem VPC available</div>
            <div className="rounded-[18px] border border-[#e2c6aa] bg-[#fbf3e8] px-5 py-4">WebRTC SDK • React / iOS / Android</div>
          </div>
        </div>
      </section>

      {/* Voice playground */}
      <section id="playground" className="relative bg-[#0a1928] text-[#dfefff] border-t border-[#112941]">
        <div className="absolute inset-0 opacity-[0.21]" style={{ background: 'radial-gradient(1050px 540px at 62% -12%, rgba(90,216,255,0.23), transparent 70%)' }} />
        <div className="relative max-w-6xl mx-auto px-6 md:px-10 py-[92px] md:py-[116px]">
          <div className="grid lg:grid-cols-[1.06fr_0.94fr] gap-12 items-start">
            <div>
              <div className="text-[11.2px] uppercase tracking-[0.2em] text-[#7dccf1]">Live voice lab</div>
              <h3 className="font-display text-[42px] md:text-[56px] leading-[0.96] tracking-[-0.028em] mt-3">Talk to <span className="text-[#9fe8ff]">Mira.</span></h3>
              <p className="mt-3 text-[16.6px] text-[#afcee0] max-w-[520px]">Type a prompt, pick a personality, hear it back in real time. This is streaming Speech-to-Speech, not TTS trickery.</p>
              <Playground />
            </div>

            <div className="rounded-[26px] border border-white/[0.11] bg-white/[0.035] p-[22px]">
              <div className="text-[12.1px] text-[#9fd8f1] mb-3">Live call feed</div>
              <LiveCallFeed />
              <div className="mt-5 text-[12.7px] text-[#89b8ca]">
                2,188 calls handled in the last hour • 4.7 / 5 avg CSAT • 11ms p95 barge-in
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Use cases */}
      <section className="bg-[#f6efe5] border-y border-[#e4cfb9]">
        <div className="max-w-6xl mx-auto px-6 md:px-10 py-[94px]">
          <h3 className="font-display text-[40px] md:text-[53px] tracking-[-0.027em] text-[#26180f]">Built for real conversations.</h3>
          <div className="mt-10 grid md:grid-cols-3 gap-[18px]">
            {[
              { title: 'Support', desc: 'Resolve, don’t deflect. Mira detects frustration, slows down, and actually solves the ticket — in 11 languages.', stat: '−38% handle time' },
              { title: 'Sales', desc: 'Outbound that people pick up. Warms prospects, books meetings, hands off cleanly. No robovoice.', stat: '3.2× connect rate' },
              { title: 'Healthcare', desc: 'Appointment intake, prior-auth calls, refill reminders. HIPAA-ready, gentle bedside manner.', stat: '94% patient CSAT' },
            ].map(c=>(
              <div key={c.title} className="rounded-[24px] border border-[#e2c6aa] bg-[#fbf2e6] p-[24px]">
                <div className="text-[11.7px] uppercase tracking-wider text-[#b1673a]">{c.title}</div>
                <div className="mt-[9px] text-[22px] font-[610] tracking-tight text-[#24160e]">{c.stat}</div>
                <p className="mt-3 text-[14.6px] leading-relaxed text-[#563726]">{c.desc}</p>
                <button className="mt-5 text-[13.35px] underline underline-offset-4 decoration-[#d0996f] text-[#503020]">View demo →</button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* API */}
      <section className="bg-[#f3e7d6]">
        <div className="max-w-6xl mx-auto px-6 md:px-10 py-[92px]">
          <div className="grid lg:grid-cols-2 gap-10 items-center">
            <div>
              <div className="text-[11.4px] uppercase tracking-[0.19em] text-[#b4683d]">Ship in an afternoon</div>
              <h3 className="font-display text-[40px] md:text-[52px] tracking-[-0.028em] mt-2 text-[#25170e]">const voice = await resonix.call()</h3>
              <p className="mt-3 text-[16.8px] text-[#573728] max-w-[520px]">Three lines to a production voice agent. WebRTC, SIP, or phone number — same API.</p>
              <div className="mt-6 flex flex-wrap gap-2 text-[12.2px] text-[#6a3b25]">
                <span className="px-3 py-1.5 rounded-full bg-[#fbf1e5] border border-[#e1c0a4]">TypeScript SDK</span>
                <span className="px-3 py-1.5 rounded-full bg-[#fbf1e5] border border-[#e1c0a4]">Python</span>
                <span className="px-3 py-1.5 rounded-full bg-[#fbf1e5] border border-[#e1c0a4]">Go</span>
                <span className="px-3 py-1.5 rounded-full bg-[#fbf1e5] border border-[#e1c0a4]">REST + WS</span>
              </div>
            </div>
            <div className="rounded-[22px] border border-[#deb996] bg-[#22150f] text-[#f5e6d6] p-5 shadow-[0_24px_70px_rgba(71,34,11,0.20)] overflow-x-auto">
<pre className="text-[12.8px] leading-relaxed">{`import { Resonix } from "@resonix/sdk"

const rx = new Resonix(process.env.RESONIX_KEY)

const call = await rx.calls.create({
  voice: "mira-warm",
  instruction: "You are a helpful clinic receptionist. Be concise and kind.",
  languages: ["en","es"],
  tools: [ bookAppointment, lookupPatient ],
  barge_in: true,
  emotion: "calm"
})

call.on("transcript", (t) => console.log(t))
call.connect()`}</pre>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="bg-[#f6efe5]" id="pricing">
        <div className="max-w-6xl mx-auto px-6 md:px-10 py-[96px]">
          <h3 className="font-display text-[40px] md:text-[53px] tracking-[-0.028em] text-[#25170e]">Simple usage pricing.</h3>
          <div className="mt-9 grid md:grid-cols-3 gap-[18px]">
            {[
              {name:'Build', price:'$0', sub:'/mo + usage', perks:['500 free minutes','All 42 languages','Community support']},
              {name:'Scale', price:'$0.072', sub:'/ min', perks:['Priority inference', 'SIP / PSTN', 'Phone numbers included','Email + Slack support'], highlight:true},
              {name:'Harbor', price:'Custom', sub:'Dedicated', perks:['On-prem / VPC','BAAs + HIPAA','Reserved capacity','Success engineer']},
            ].map(p=>(
              <div key={p.name} className={cn(
                "rounded-[24px] border p-[24px]",
                p.highlight ? "border-[#d2874c] bg-[#fff6ea] shadow-[0_20px_60px_rgba(168,83,30,0.11)]" : "border-[#e2c6aa] bg-[#fdf4e8]"
              )}>
                <div className="text-[12.3px] uppercase tracking-wider text-[#a8643b]">{p.name}</div>
                <div className="mt-2 text-[33px] font-[650] tracking-tight text-[#231610]">{p.price}<span className="text-[14px] font-[500] text-[#7a4a2e] ml-1.5">{p.sub}</span></div>
                <ul className="mt-5 space-y-2 text-[14.2px] text-[#553625]">
                  {p.perks.map(x=> <li key={x}>• {x}</li>)}
                </ul>
                <button className={cn("mt-6 w-full rounded-full py-2.5 text-[13.6px] font-medium",
                  p.highlight ? "bg-[#20130c] text-[#fbe9d7]" : "border border-[#d7b392] text-[#3d2517] bg-[#fcf0e2]"
                )}>Start free</button>
              </div>
            ))}
          </div>
          <p className="mt-5 text-[13.3px] text-[#7b4b2e]">Volume discounts after 250k minutes/mo. Enterprise egress included.</p>
        </div>
      </section>

      {/* Final shore CTA */}
      <section className="relative bg-[#071522] text-[#dff6ff] overflow-hidden">
        <div className="absolute inset-0 opacity-[.82]">
          <svg viewBox="0 0 1440 420" className="absolute bottom-0 w-full h-[320px]" preserveAspectRatio="none">
            <defs>
              <linearGradient id="nightSea" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor="#0b2942" />
                <stop offset="100%" stopColor="#071522" />
              </linearGradient>
            </defs>
            <path d="M0 162 C220 128 430 190 680 150 C910 115 1120 176 1440 132 L1440 420 L0 420Z" fill="#0a2237"/>
            <path d="M0 214 C245 188 462 238 726 199 C984 162 1158 224 1440 191 L1440 420 L0 420Z" fill="#081826" />
          </svg>
        </div>
        <div className="relative max-w-6xl mx-auto px-6 md:px-10 py-[98px] md:py-[122px]">
          <div className="max-w-[720px]">
            <div className="text-[11.3px] uppercase tracking-[0.21em] text-[#7fcee9]">Resonix</div>
            <h4 className="font-display text-[46px] md:text-[68px] leading-[0.94] tracking-[-0.03em] mt-3">Let your product pick up the phone.</h4>
            <p className="mt-4 text-[17.4px] text-[#b8d8e6]">Start free. Ship a voice in 20 minutes. Cancel anytime.</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a href="#playground" className="px-5 py-3 rounded-full bg-[#def8ff] text-[#08202c] font-[600] text-[14px]">Create your first voice</a>
              <a href="#" className="px-5 py-3 rounded-full border border-white/[0.22] text-[#cdefff] text-[14px]">Talk to sales</a>
            </div>
          </div>
        </div>
      </section>

      <footer className="bg-[#f6efe5] border-t border-[#e1c9af]">
        <div className="max-w-6xl mx-auto px-6 md:px-10 py-12 text-[13.5px] text-[#6b3f26] grid md:grid-cols-4 gap-10">
          <div>
            <div className="font-[700] text-[17px] text-[#23140c] tracking-tight" style={{ fontFamily: `"Fraunces", ui-serif` }}>Resonix</div>
            <p className="mt-2 text-[#6d4229] max-w-[250px]">The voice layer for the internet. San Francisco • Lisbon.</p>
          </div>
          <div className="space-y-2">
            <div className="font-[600] text-[#2b1810]">Product</div>
            <div>Voices</div><div>Calls API</div><div>Realtime SDK</div><div>Pricing</div>
          </div>
          <div className="space-y-2">
            <div className="font-[600] text-[#2b1810]">Company</div>
            <div>Changelog</div><div>Security</div><div>Careers</div><div>Contact</div>
          </div>
          <div className="space-y-2">
            <div className="font-[600] text-[#2b1810]">Resources</div>
            <div>Docs</div><div>Playground</div><div>Status</div><div>System prompt guide</div>
          </div>
        </div>
        <div className="border-t border-[#e1c8af] py-6 px-6 md:px-10 text-[12.3px] text-[#95644a] flex flex-wrap gap-6 justify-between max-w-6xl mx-auto">
          <span>© 2026 Resonix Labs, Inc.</span>
          <span className="flex gap-6"><a>Privacy</a><a>Terms</a><a>X / Twitter</a></span>
        </div>
      </footer>
    </div>
  )
}

function Nav() {
  return (
    <header className="fixed top-0 inset-x-0 z-[70]">
      <div className="max-w-6xl mx-auto px-5 md:px-10 pt-4">
        <div className="flex items-center justify-between rounded-full border border-[#d9b99a]/90 bg-[#fcf3e7]/80 backdrop-blur-xl px-5 md:px-6 py-[11px] shadow-[0_10px_36px_rgba(91,49,21,0.10)]">
          <div className="flex items-center gap-8">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-[11px] bg-[#21130c] text-[#f8e4ce] flex items-center justify-center text-[11.8px] font-[660]">⟐</div>
              <span className="font-[680] tracking-tight text-[#22150f]" style={{ fontFamily: `"Fraunces", ui-serif` }}>Resonix</span>
            </div>
            <nav className="hidden md:flex items-center gap-7 text-[13.6px] text-[#503121]">
              <a href="#features" className="hover:text-[#1d120c]">Voices</a>
              <a href="#playground" className="hover:text-[#1d120c]">Playground</a>
              <a href="#pricing" className="hover:text-[#1d120c]">Pricing</a>
              <a href="#" className="hover:text-[#1d120c]">Docs</a>
            </nav>
          </div>
          <div className="flex items-center gap-3">
            <a href="#" className="hidden sm:block text-[13.5px] text-[#4b2d1d] hover:text-[#20110a]">Sign in</a>
            <a href="#playground" className="px-3.5 py-2 rounded-full bg-[#1f120b] text-[#fbe8d3] text-[13.15px] font-[560]">Start free</a>
          </div>
        </div>
      </div>
    </header>
  )
}

function Playground() {
  const [voice, setVoice] = useState('Mira');
  const [personality, setPersonality] = useState('Warm');
  const [text, setText] = useState('Hey, I’m Mira from Resonix. I can switch accents, emotion, and pacing in real time — want to hear it?');
  const [isSpeaking, setIsSpeaking] = useState(false);

  return (
    <div className="mt-6 rounded-[22px] border border-white/[0.13] bg-[#0e2436]/95 p-4 md:p-5">
      <div className="flex flex-wrap gap-2 text-[12.2px]">
        {['Mira','Kai','Soren','Ama'].map(v => (
          <button key={v} onClick={()=>setVoice(v)} className={cn("px-3 py-1.5 rounded-full border transition",
            voice === v ? "bg-[#dff8ff] text-[#072435] border-[#dff8ff]" : "border-white/[0.16] text-[#bcdde9] hover:border-white/[0.28]"
          )}>{v}</button>
        ))}
        <div className="w-px h-6 bg-white/[0.15] mx-1 self-center" />
        {['Warm','Crisp','Playful','Calm'].map(p => (
          <button key={p} onClick={()=>setPersonality(p)} className={cn("px-3 py-1.5 rounded-full border transition",
            personality === p ? "bg-white/[0.11] text-[#e8fbff] border-white/[0.28]" : "border-white/[0.13] text-[#a9cad8] hover:border-white/[0.24]"
          )}>{p}</button>
        ))}
      </div>

      <textarea
        value={text}
        onChange={(e)=>setText(e.target.value)}
        className="mt-4 w-full h-[116px] rounded-[16px] bg-[#0b1d2d] border border-white/[0.12] px-4 py-3 text-[14.5px] text-[#daf3ff] outline-none focus:border-[#8cdfff]/60 resize-none"
        placeholder="Type what Mira should say…"
      />

      <div className="mt-3 flex items-center justify-between">
        <div className="text-[12px] text-[#8bbed0]">Streaming s2s • {voice} • {personality}</div>
        <button
          onClick={()=> { setIsSpeaking(s=>!s); setTimeout(()=>setIsSpeaking(false), 2350)}}
          className={cn("px-4 py-2.5 rounded-full text-[13.4px] font-[600] transition",
            isSpeaking ? "bg-[#ff7951] text-white" : "bg-[#dff8ff] text-[#072736]"
          )}
        >
          {isSpeaking ? "Stop" : "▶ Speak"}
        </button>
      </div>

      <div className="mt-4 h-[68px] rounded-[14px] bg-[#0a1b29] border border-white/[0.085] overflow-hidden relative">
        <MiniWave isSpeaking={isSpeaking} />
      </div>
    </div>
  )
}

function MiniWave({ isSpeaking }: { isSpeaking: boolean }) {
  return (
    <div className="absolute inset-0 flex items-center justify-center gap-[3.2px] px-4">
      {Array.from({ length: 72 }).map((_, i) => (
        <motion.div
          key={i}
          className="w-[2.45px] rounded-full bg-[#79d8f7]"
          animate={isSpeaking ? { height: [6, 18 + Math.sin(i * 1.9) * 14 + Math.random()*14, 7] } : { height: 6 }}
          transition={isSpeaking ? { duration: 0.52 + (i%5)*0.07, repeat: Infinity, repeatType:"mirror", ease: "easeInOut" }:{duration:0.2}}
          style={{ opacity: 0.92 - Math.abs(i-36)/68 }}
        />
      ))}
    </div>
  )
}

function LiveCallFeed() {
  const [rows, setRows] = useState([
    { who: 'Mira • support', text: 'I can get that refund processed for you in about 20 seconds.', ms: 284, tag: 'Solved' },
    { who: 'Kai • sales', text: 'Got it — booking Thursday 2pm PT. Sending the calendar invite now.', ms: 301, tag: 'Booked' },
    { who: 'Ama • health', text: 'Your prescription refill is confirmed for pickup tomorrow.', ms: 269, tag: 'Live' },
  ]);

  useEffect(() => {
    const int = setInterval(() => {
      setRows(r => [
        {
          who: ['Mira • support', 'Kai • sales', 'Soren • inbound', 'Ama • health'][Math.floor(Math.random()*4)],
          text: [
            'Just verifying — is that the best callback number?',
            'Perfect, I’ve added the notes to your account.',
            'I can absolutely help with that. One moment.',
            'Got your appointment — Tuesday 10:40am works.'
          ][Math.floor(Math.random()*4)],
          ms: 258 + Math.floor(Math.random()*84),
          tag: ['Live','Solved','Booked'][Math.floor(Math.random()*3)]
        },
        ...r.slice(0,2)
      ])
    }, 2850)
    return () => clearInterval(int)
  }, [])

  return (
    <div className="space-y-3 min-h-[210px]">
      <AnimatePresence initial={false}>
        {rows.map((row, idx) => (
          <motion.div
            key={row.text + idx}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="rounded-[16px] border border-white/[0.1] bg-[#0d2233] px-4 py-3"
          >
            <div className="flex items-center justify-between text-[11.7px] text-[#8ac8d9]">
              <span>{row.who}</span>
              <span>{row.ms}ms • {row.tag}</span>
            </div>
            <div className="mt-1.5 text-[13.9px] text-[#d8f3ff]">{row.text}</div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}