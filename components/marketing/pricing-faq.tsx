"use client";

import { useState, useRef } from "react";
import { motion, useInView, AnimatePresence } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface FaqItem {
  question: string;
  answer: string;
}

const faqs: FaqItem[] = [
  {
    question: "What counts as a character?",
    answer:
      "A character is any single character in the text you send to our API, including spaces and punctuation. For example, \"Hello world\" is 11 characters.",
  },
  {
    question: "Can I upgrade or downgrade my plan at any time?",
    answer:
      "Yes, you can change your plan at any time. Upgrades take effect immediately; downgrades take effect at the end of your current billing period.",
  },
  {
    question: "What happens if I exceed my character limit?",
    answer:
      "On the Free plan, requests will be blocked once you hit your limit. On the Pro plan, additional characters are charged at a per-character overage rate shown in your dashboard.",
  },
  {
    question: "Do you offer a refund?",
    answer:
      "Yes, we offer a 14-day money-back guarantee for all paid plans. Contact our support team and we'll issue a full refund, no questions asked.",
  },
  {
    question: "How does voice cloning work?",
    answer:
      "Upload a clean audio sample (minimum 10 seconds) of the voice you want to clone. Our system will generate a voice profile that you can then use in any of your text-to-speech requests.",
  },
  {
    question: "Is there an API rate limit?",
    answer:
      "Free plans are limited to 10 requests/minute. Pro plans allow up to 100 requests/minute. Enterprise plans have custom rate limits based on your needs.",
  },
  {
    question: "Do you support SSML?",
    answer:
      "Yes, Resonix supports a subset of SSML tags including break, emphasis, prosody, and say-as. Full SSML support is available on Pro and Enterprise plans.",
  },
  {
    question: "Can I use Resonix for commercial projects?",
    answer:
      "Absolutely. All paid plans include a commercial use license. Free plan outputs can be used commercially with attribution. Enterprise plans include extended licensing options.",
  },
];

function FaqItem({ item }: { item: FaqItem }) {
  const [open, setOpen] = useState(false);

  return (
    <div
      className={cn(
        "border border-border rounded-xl overflow-hidden",
        "transition-all duration-200",
        open ? "glass" : "hover:border-primary/20"
      )}
    >
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between gap-4 px-6 py-5 text-left"
        aria-expanded={open}
      >
        <span className="font-medium text-foreground text-sm sm:text-base">
          {item.question}
        </span>
        <motion.div
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: 0.25, ease: "easeInOut" }}
          className="flex-shrink-0"
        >
          <ChevronDown size={18} className="text-muted-foreground" />
        </motion.div>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <p className="px-6 pb-5 text-sm text-muted-foreground leading-relaxed">
              {item.answer}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function PricingFaq() {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <section className="py-24 lg:py-32" ref={ref}>
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-14"
        >
          <h2 className="heading-display text-4xl sm:text-5xl text-foreground mb-4">
            Frequently Asked{" "}
            <span className="gradient-text">Questions</span>
          </h2>
          <p className="text-muted-foreground">
            Everything you need to know about our pricing and plans.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.15 }}
          className="flex flex-col gap-3"
        >
          {faqs.map((faq) => (
            <FaqItem key={faq.question} item={faq} />
          ))}
        </motion.div>
      </div>
    </section>
  );
}
