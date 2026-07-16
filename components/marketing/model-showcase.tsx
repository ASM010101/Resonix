"use client";

import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";

const models = [
  {
    name: "Kokoro",
    description: "Ultra-fast CPU inference with natural prosody. Perfect for high-volume generation.",
    badge: "82M params",
    badgeVariant: "default" as const,
    status: "active",
    color: "from-[#fbf3e8] to-[#f4e0c9]",
    border: "border-[#e2c6aa]",
  },
  {
    name: "XTTS-v2",
    description: "Cross-lingual voice cloning in 16 languages. Clone any voice, any accent.",
    badge: "Voice Clone",
    badgeVariant: "secondary" as const,
    status: "active",
    color: "from-[#fbf3e8] to-[#f4e0c9]",
    border: "border-[#e2c6aa]",
  },
  {
    name: "StyleTTS 2",
    description: "Human-level naturalness and expressiveness. State-of-the-art quality.",
    badge: "SOTA",
    badgeVariant: "default" as const,
    status: "active",
    color: "from-[#fbf3e8] to-[#f4e0c9]",
    border: "border-[#e2c6aa]",
  },
  {
    name: "Bark",
    description: "Generative voice model with emotional speech and non-verbal sounds.",
    badge: "Generative",
    badgeVariant: "warning" as const,
    status: "coming",
    color: "from-[#fbf3e8] to-[#f4e0c9]",
    border: "border-[#e2c6aa]",
  },
  {
    name: "WhisperSpeech",
    description: "Open and hackable TTS pipeline. Full transparency, full control.",
    badge: "Open",
    badgeVariant: "outline" as const,
    status: "coming",
    color: "from-[#fbf3e8] to-[#f4e0c9]",
    border: "border-[#e2c6aa]",
  },
  {
    name: "OpenVoice",
    description: "Instant voice cloning with granular style control and cross-lingual support.",
    badge: "Fast Clone",
    badgeVariant: "default" as const,
    status: "coming",
    color: "from-[#fbf3e8] to-[#f4e0c9]",
    border: "border-[#e2c6aa]",
  },
];

export function ModelShowcase() {
  return (
    <section id="models" className="bg-[#f6efe5] py-24 sm:py-32 border-t border-[#e5cfb8] font-instrument">
      <div className="mx-auto max-w-6xl px-6 md:px-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[#d2874c]/30 bg-[#fbf2e6] text-xs font-bold text-[#b4683d] mb-4">
            Model Infrastructure
          </div>
          <h2 className="font-fraunces font-display text-[40px] md:text-[53px] tracking-[-0.028em] text-[#25170e] font-bold">
            Powered by <span className="text-[#b75421]">World-Class Models</span>
          </h2>
          <p className="text-[#5a3c28] text-base sm:text-lg max-w-2xl mx-auto mt-2 font-medium">
            We don&apos;t lock you into one model. Our intelligent router always selects
            the best model for your task.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {models.map((model, i) => (
            <motion.div
              key={model.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.07, duration: 0.4 }}
              whileHover={{ y: -2 }}
              className={`relative rounded-2xl p-6 border ${model.border} bg-gradient-to-br ${model.color} group hover:shadow-md transition-all duration-300`}
            >
              {/* Status dot */}
              <div className="absolute top-4 right-4 flex items-center gap-1.5 font-semibold">
                <div
                  className={`h-2 w-2 rounded-full ${
                    model.status === "active"
                      ? "bg-emerald-500 shadow-[0_0_6px_rgba(16,185,129,0.6)]"
                      : "bg-[#7e5440]"
                  }`}
                />
                <span className="text-xs text-[#7e5440]">
                  {model.status === "active" ? "Active" : "Soon"}
                </span>
              </div>

              <h3 className="font-fraunces font-display font-bold text-xl mb-1.5 text-[#23130c]">
                {model.name}
              </h3>
              <Badge variant={model.badgeVariant} className="mb-3 text-[10px] font-bold uppercase tracking-wider bg-[#20130c] text-[#fbe9d7] hover:bg-[#20130c] rounded-full border-none">
                {model.badge}
              </Badge>
              <p className="text-[#5b3b28] text-sm leading-relaxed font-medium">
                {model.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
