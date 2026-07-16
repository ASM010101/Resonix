"use client";

import { motion } from "framer-motion";
import { Mic2, Copy, Zap, Repeat2, Layers, Code2 } from "lucide-react";

const features = [
  {
    icon: Mic2,
    k: "TTS",
    t: "Text to Speech",
    d: "Generate natural speech with Kokoro voices across the nine language families exposed by the voice catalog.",
    badge: "9 Languages",
  },
  {
    icon: Copy,
    k: "Clone",
    t: "Voice Profiles",
    d: "Create reusable voice profiles from reference audio and keep each profile isolated to its owner.",
    badge: "Private Profiles",
  },
  {
    icon: Zap,
    k: "Stream",
    t: "Chunked Playback",
    d: "Start playback from length-prefixed audio chunks while longer synthesis requests continue processing.",
    badge: "Binary Streaming",
  },
  {
    icon: Repeat2,
    k: "Control",
    t: "Speech Controls",
    d: "Choose a voice, speed, volume, and output format through validated dashboard and API requests.",
    badge: "Typed Inputs",
  },
  {
    icon: Layers,
    k: "Models",
    t: "Multi-Engine Runtime",
    d: "Route synthesis between Kokoro, Pocket TTS, and Chatterbox voice cloning services.",
    badge: "3 Engines",
  },
  {
    icon: Code2,
    k: "API",
    t: "Developer API",
    d: "Use hashed API keys, documented REST endpoints, usage metering, and a lightweight Python client.",
    badge: "REST + Python",
  },
];

const cardVariants = {
  hidden: { opacity: 0, y: 30, filter: "blur(6px)" },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: {
      duration: 0.5,
      delay: i * 0.08,
      ease: [0.25, 0.4, 0.25, 1] as [number, number, number, number],
    },
  }),
};

export function Features() {
  return (
    <section id="features" className="relative bg-[#f6efe5] py-24 sm:py-32 font-instrument">
      <div className="max-w-6xl mx-auto px-6 md:px-10">
        
        {/* Header Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[#d2874c]/30 bg-[#fbf2e6] text-xs font-bold text-[#b4683d] mb-4">
            Platform Features
          </div>
          <h2 className="font-fraunces font-display text-[42px] md:text-[59px] leading-[0.97] tracking-[-0.028em] mt-3 text-[#231811] font-bold">
            Everything Voice. <span className="text-[#b75421]">Nothing Else.</span>
          </h2>
          <p className="mt-4 text-[#5a3c28] text-base sm:text-lg max-w-2xl mx-auto font-medium">
            One platform to generate, clone, transform, and deploy voice at any scale.
          </p>
        </motion.div>

        {/* 6-Column Feature Grid (styled in sandy colors) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-[18px]">
          {features.map((f, i) => (
            <motion.div
              key={f.k}
              custom={i}
              variants={cardVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-60px" }}
              whileHover={{ y: -6, transition: { duration: 0.25 } }}
              className="rounded-[24px] border border-[#e2c6aa] bg-gradient-to-b from-[#fbf3e8] to-[#f4e0c9] p-[22px] min-h-[248px] flex flex-col transition-colors duration-300 group"
            >
              <div className="flex items-center justify-between">
                <div className="text-[11.1px] uppercase tracking-wider text-[#a8643b] font-bold">
                  {f.k}
                </div>
                <div className="w-8 h-8 rounded-lg bg-[#20130c]/5 flex items-center justify-center text-[#20130c] group-hover:bg-[#20130c] group-hover:text-[#fbe8d3] transition-colors">
                  <f.icon className="w-4 h-4" />
                </div>
              </div>
              <div className="mt-2 text-[21px] font-bold font-fraunces tracking-tight text-[#24160e]">
                {f.t}
              </div>
              <p className="mt-3 text-[14.35px] leading-relaxed text-[#5b3b28] flex-1 font-medium">
                {f.d}
              </p>
              <div className="mt-4 inline-flex self-start text-[11.45px] font-bold px-2.5 py-1.5 rounded-full bg-[#f9e8d4] border border-[#e3bf9f] text-[#7a462b]">
                {f.badge}
              </div>
            </motion.div>
          ))}
        </div>

        {/* Bottom row */}
        <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-[18px] text-[13.9px] text-[#5b3b28] font-semibold">
          <div className="rounded-[18px] border border-[#e2c6aa] bg-[#fbf3e8] px-5 py-4 text-center md:text-left hover:shadow-sm transition-shadow">
            Server-side API keys are stored as one-way SHA-256 hashes
          </div>
          <div className="rounded-[18px] border border-[#e2c6aa] bg-[#fbf3e8] px-5 py-4 text-center md:text-left hover:shadow-sm transition-shadow">
            Character quotas are reserved atomically before inference
          </div>
          <div className="rounded-[18px] border border-[#e2c6aa] bg-[#fbf3e8] px-5 py-4 text-center md:text-left hover:shadow-sm transition-shadow">
            Self-hostable inference services with authenticated access
          </div>
        </div>

      </div>
    </section>
  );
}
