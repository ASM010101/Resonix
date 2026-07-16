"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

export function CtaSection() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    // Simulate API call
    await new Promise((r) => setTimeout(r, 1000));
    toast.success("You're on the list! We'll be in touch soon.");
    setEmail("");
    setLoading(false);
  };

  return (
    <section className="relative bg-[#071522] text-[#dff6ff] overflow-hidden font-instrument">
      {/* Background Parallax Wave Layers */}
      <div className="absolute inset-0 opacity-[.82] pointer-events-none">
        <svg viewBox="0 0 1440 420" className="absolute bottom-0 w-full h-[320px]" preserveAspectRatio="none">
          <defs>
            <linearGradient id="nightSea" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="#0b2942" />
              <stop offset="100%" stopColor="#071522" />
            </linearGradient>
          </defs>
          <path d="M0 162 C220 128 430 190 680 150 C910 115 1120 176 1440 132 L1440 420 L0 420Z" fill="#0a2237" />
          <path d="M0 214 C245 188 462 238 726 199 C984 162 1158 224 1440 191 L1440 420 L0 420Z" fill="#081826" />
        </svg>
      </div>

      <div className="relative max-w-3xl mx-auto px-6 md:px-10 py-[98px] md:py-[122px] z-10 text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
        >
          <div className="text-[11.3px] uppercase tracking-[0.21em] text-[#7fcee9] font-bold mb-4">
            Resonix
          </div>
          <h2 className="font-fraunces font-display text-[46px] md:text-[58px] leading-[1.0] tracking-[-0.03em] mb-4 font-bold text-white">
            Ready to Hear <span className="text-[#8cdfff]">the Future?</span>
          </h2>
          <p className="text-[#b8d8e6] text-base sm:text-lg mb-10 font-semibold max-w-xl mx-auto">
            Join thousands of developers and creators already building with Resonix.
          </p>

          {/* Email Capture Form (rethemed) */}
          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto mb-4 font-instrument">
            <Input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-12 flex-1 rounded-full border border-white/20 bg-white/5 text-white placeholder-white/40 focus:border-[#8cdfff] focus:ring-1 focus:ring-[#8cdfff] px-5"
              required
            />
            <Button 
              type="submit" 
              size="lg" 
              disabled={loading}
              className="h-12 px-6 shrink-0 rounded-full bg-[#def8ff] text-[#08202c] font-bold hover:bg-white transition-colors cursor-pointer flex items-center justify-center gap-1.5"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Get Early Access
              {!loading && <ArrowRight className="h-4 w-4" />}
            </Button>
          </form>

          <p className="text-xs text-[#89b8ca] font-semibold">
            Free forever plan available. No credit card required.
          </p>
        </motion.div>
      </div>
    </section>
  );
}
