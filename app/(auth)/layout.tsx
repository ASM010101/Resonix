import { type ReactNode } from "react";

function WaveformLogo() {
  return (
    <div className="flex items-center gap-2.5">
      <div className="flex items-end gap-[3px] h-6 w-7">
        {[3, 5, 8, 5, 6, 4, 7].map((h, i) => (
          <div
            key={i}
            className="w-[3px] rounded-full bg-violet-400"
            style={{ height: `${h * 3}px` }}
          />
        ))}
      </div>
      <span className="font-display font-bold text-xl text-white tracking-tight">
        Resonix
      </span>
    </div>
  );
}

const BAR_HEIGHTS = [20, 50, 80, 60, 90, 40, 70, 55, 85, 35, 75, 45, 95, 50, 65, 30, 80, 55, 40, 70];

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen flex">
      {/* Visual panel — hidden on mobile */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden flex-col"
        style={{ background: "linear-gradient(135deg, #1a0533 0%, #0d0221 40%, #030010 100%)" }}
      >
        {/* Orbs */}
        <div className="absolute top-1/4 left-1/4 w-80 h-80 rounded-full blur-3xl opacity-40"
          style={{ background: "radial-gradient(circle, rgba(139,92,246,0.6), transparent)" }} />
        <div className="absolute bottom-1/4 right-1/4 w-64 h-64 rounded-full blur-3xl opacity-30"
          style={{ background: "radial-gradient(circle, rgba(6,182,212,0.5), transparent)" }} />
        <div className="absolute top-1/2 right-0 w-48 h-48 rounded-full blur-3xl opacity-25"
          style={{ background: "radial-gradient(circle, rgba(79,70,229,0.6), transparent)" }} />

        {/* Grid overlay */}
        <div className="absolute inset-0 grid-bg opacity-20" />

        {/* Content */}
        <div className="relative z-10 flex flex-col h-full p-10">
          {/* Logo */}
          <WaveformLogo />

          {/* Center quote */}
          <div className="flex-1 flex flex-col items-center justify-center text-center px-8">
            <div className="w-16 h-16 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/20 flex items-center justify-center mb-8">
              <div className="flex items-end gap-1 h-8">
                {[4, 7, 10, 7, 8, 5, 9].map((h, i) => (
                  <div key={i} className="w-1 rounded-full bg-violet-300 wave-bar"
                    style={{ height: `${h * 3}px`, animationDelay: `${i * 0.1}s` }} />
                ))}
              </div>
            </div>
            <blockquote className="text-white/90 text-2xl font-display font-semibold leading-tight mb-4">
              &ldquo;The voice of tomorrow,
              <br />
              available today.&rdquo;
            </blockquote>
            <p className="text-white/50 text-sm">
              Powering the next generation of voice applications
            </p>
          </div>

          {/* Waveform at bottom */}
          <div className="flex items-end justify-center gap-1 h-12 opacity-40">
            {BAR_HEIGHTS.map((h, i) => (
              <div key={i} className="w-1 rounded-full bg-violet-400 wave-bar"
                style={{ height: `${h}%`, animationDelay: `${i * 0.06}s` }} />
            ))}
          </div>
        </div>
      </div>

      {/* Form panel */}
      <div className="flex-1 flex items-center justify-center p-6 bg-background">
        {children}
      </div>
    </div>
  );
}
