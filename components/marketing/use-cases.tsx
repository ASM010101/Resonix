"use client";

import { motion } from "framer-motion";
import Link from "next/link";

const useCases = [
  {
    title: "Narration",
    desc: "Turn articles, lessons, and product copy into downloadable speech with adjustable voice and pacing.",
    stat: "Natural speech",
  },
  {
    title: "Prototyping",
    desc: "Test voice experiences through the browser playground before integrating the authenticated REST API.",
    stat: "API-first workflow",
  },
  {
    title: "Voice Profiles",
    desc: "Create and reuse private voice profiles for projects where you have the speaker’s consent.",
    stat: "Reusable voices",
  },
];

export function UseCases() {
  return (
    <section className="bg-[#f6efe5] border-y border-[#e4cfb9] font-instrument">
      <div className="max-w-6xl mx-auto px-6 md:px-10 py-[94px]">
        <motion.h3
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="font-fraunces font-display text-[40px] md:text-[53px] tracking-[-0.027em] text-[#26180f]"
        >
          Built for real conversations.
        </motion.h3>
        
        <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-[18px]">
          {useCases.map((c, i) => (
            <motion.div
              key={c.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1, duration: 0.5 }}
              whileHover={{ y: -5, transition: { duration: 0.2 } }}
              className="rounded-[24px] border border-[#e2c6aa] bg-[#fbf2e6] p-[24px] flex flex-col justify-between"
            >
              <div>
                <div className="text-[11.7px] uppercase tracking-wider text-[#b1673a] font-bold">
                  {c.title}
                </div>
                <div className="mt-[9px] text-[22px] font-bold tracking-tight text-[#24160e] font-fraunces">
                  {c.stat}
                </div>
                <p className="mt-3 text-[14.6px] leading-relaxed text-[#563726] font-medium">
                  {c.desc}
                </p>
              </div>
              <div>
                <Link
                  href="/playground"
                  className="mt-5 inline-block text-[13.35px] font-bold underline underline-offset-4 decoration-[#d0996f] text-[#503020] hover:text-black hover:decoration-black transition-colors"
                >
                  Try the playground →
                </Link>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
