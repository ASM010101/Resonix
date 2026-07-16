"use client";

import { motion } from "framer-motion";
import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

const testimonials = [
  {
    quote: "The voice quality blew my mind. My podcast listeners can't tell the difference from my real voice.",
    author: "Sarah K.",
    role: "Podcast Creator",
    avatar: "SK",
    color: "from-violet-500 to-purple-600",
  },
  {
    quote: "We integrated the Resonix API in 2 hours. The documentation is the cleanest I've ever seen.",
    author: "Marcus T.",
    role: "Senior Engineer",
    avatar: "MT",
    color: "from-cyan-500 to-sky-600",
  },
  {
    quote: "Voice cloning took 10 seconds. I now have my own AI voice for all my content. Game changer.",
    author: "Diego R.",
    role: "Content Creator",
    avatar: "DR",
    color: "from-emerald-500 to-teal-600",
  },
  {
    quote: "Real-time latency is genuinely sub-100ms. This now powers our entire voice assistant product.",
    author: "Priya M.",
    role: "AI Startup CTO",
    avatar: "PM",
    color: "from-orange-500 to-amber-600",
  },
  {
    quote: "The emotion controls are insane. Happy, sad, energetic — all sound completely natural.",
    author: "Alex W.",
    role: "Audiobook Producer",
    avatar: "AW",
    color: "from-rose-500 to-pink-600",
  },
  {
    quote: "Switched from ElevenLabs. Better quality, 3x cheaper. Absolute no-brainer for our studio.",
    author: "James L.",
    role: "Developer",
    avatar: "JL",
    color: "from-indigo-500 to-blue-600",
  },
  {
    quote: "Automating our audiobooks saves 40 hours per week. The quality is consistently incredible.",
    author: "Yuki S.",
    role: "Publishing House",
    avatar: "YS",
    color: "from-violet-500 to-indigo-600",
  },
  {
    quote: "The API design is the best I've worked with. Shipped our voice feature in a single afternoon.",
    author: "Chen Z.",
    role: "Full-stack Dev",
    avatar: "CZ",
    color: "from-cyan-500 to-violet-600",
  },
];

function TestimonialCard({ t }: { t: (typeof testimonials)[0] }) {
  return (
    <div className="shrink-0 w-72 rounded-2xl border border-[#e2c6aa] bg-[#fdf4e8] p-5 mx-3 font-instrument shadow-sm hover:shadow-md transition-shadow duration-300">
      <div className="flex gap-0.5 mb-3">
        {Array(5)
          .fill(0)
          .map((_, i) => (
            <Star key={i} className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
          ))}
      </div>
      <p className="text-sm text-[#503124] leading-relaxed mb-4 font-semibold">
        &ldquo;{t.quote}&rdquo;
      </p>
      <div className="flex items-center gap-2.5">
        <div
          className={cn(
            "w-8 h-8 rounded-full bg-gradient-to-br flex items-center justify-center text-xs font-bold text-white shrink-0",
            t.color
          )}
        >
          {t.avatar}
        </div>
        <div>
          <p className="text-xs font-bold text-[#23130c]">{t.author}</p>
          <p className="text-[11px] text-[#7a4a2e] font-semibold">{t.role}</p>
        </div>
      </div>
    </div>
  );
}

export function Testimonials() {
  const row1 = testimonials.slice(0, 4);
  const row2 = testimonials.slice(4);

  return (
    <section className="bg-[#f6efe5] py-24 sm:py-32 overflow-hidden border-t border-[#e5cfb8]">
      <div className="mx-auto max-w-6xl px-6 md:px-10 mb-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[#d2874c]/30 bg-[#fbf2e6] text-xs font-bold text-[#b4683d] mb-4">
            Testimonials
          </div>
          <h2 className="font-fraunces font-display text-[40px] md:text-[53px] tracking-[-0.028em] text-[#25170e] font-bold">
            Loved by <span className="text-[#b75421]">Creators & Developers</span>
          </h2>
        </motion.div>
      </div>

      {/* Row 1 — left scroll */}
      <div className="relative mb-4">
        <div className="flex marquee-track">
          {[...row1, ...row1, ...row1].map((t, i) => (
            <TestimonialCard key={i} t={t} />
          ))}
        </div>
        <div className="absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-[#f6efe5] to-transparent pointer-events-none z-20" />
        <div className="absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-[#f6efe5] to-transparent pointer-events-none z-20" />
      </div>

      {/* Row 2 — right scroll (reverse) */}
      <div className="relative">
        <div className="flex" style={{ animation: "marquee 25s linear infinite reverse" }}>
          {[...row2, ...row2, ...row2].map((t, i) => (
            <TestimonialCard key={i} t={t} />
          ))}
        </div>
        <div className="absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-[#f6efe5] to-transparent pointer-events-none z-20" />
        <div className="absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-[#f6efe5] to-transparent pointer-events-none z-20" />
      </div>
    </section>
  );
}
