"use client";

import { motion } from "framer-motion";

export function ApiShowcase() {
  const codeString = `import { Resonix } from "@resonix/sdk"

const rx = new Resonix(process.env.RESONIX_KEY)

const call = await rx.calls.create({
  voice: "mira-warm",
  instruction: "You are a clinic receptionist. Be concise and kind.",
  languages: ["en", "es"],
  tools: [ bookAppointment, lookupPatient ],
  barge_in: true,
  emotion: "calm"
})

call.on("transcript", (t) => console.log(t))
call.connect()`;

  return (
    <section className="bg-[#f3e7d6] font-instrument overflow-hidden">
      <div className="max-w-6xl mx-auto px-6 md:px-10 py-[92px]">
        <div className="grid lg:grid-cols-2 gap-10 items-center">
          
          {/* Left copy */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <div className="text-[11.4px] uppercase tracking-[0.19em] text-[#b4683d] font-bold">
              Ship in an afternoon
            </div>
            <h3 className="font-display font-fraunces text-[40px] md:text-[52px] tracking-[-0.028em] mt-2 text-[#25170e] font-bold">
              const voice = await resonix.call()
            </h3>
            <p className="mt-3 text-[16.8px] text-[#573728] max-w-[520px] font-medium">
              Three lines to a production voice agent. WebRTC, SIP, or phone number — same API.
            </p>
            
            {/* SDK Tags */}
            <div className="mt-6 flex flex-wrap gap-2 text-[12.2px] text-[#6a3b25] font-semibold">
              <span className="px-3 py-1.5 rounded-full bg-[#fbf1e5] border border-[#e1c0a4]">
                TypeScript SDK
              </span>
              <span className="px-3 py-1.5 rounded-full bg-[#fbf1e5] border border-[#e1c0a4]">
                Python
              </span>
              <span className="px-3 py-1.5 rounded-full bg-[#fbf1e5] border border-[#e1c0a4]">
                Go
              </span>
              <span className="px-3 py-1.5 rounded-full bg-[#fbf1e5] border border-[#e1c0a4]">
                REST + WS
              </span>
            </div>
          </motion.div>

          {/* Right code mockup */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="rounded-[22px] border border-[#deb996] bg-[#22150f] text-[#f5e6d6] p-5 shadow-[0_24px_70px_rgba(71,34,11,0.20)] overflow-x-auto font-mono"
          >
            {/* Custom scrollbar styles mapped inline */}
            <pre className="text-[12.8px] leading-relaxed select-all">
              <code>{codeString}</code>
            </pre>
          </motion.div>

        </div>
      </div>
    </section>
  );
}
