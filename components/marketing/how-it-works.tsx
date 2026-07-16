"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform, useInView } from "framer-motion";
import { FileText, Users, Rocket } from "lucide-react";

const steps = [
  {
    number: "01",
    icon: FileText,
    title: "Write Your Text",
    description: "Paste or type any text. Support for 50+ languages and dialects, from short phrases to full audiobooks.",
  },
  {
    number: "02",
    icon: Users,
    title: "Choose a Voice",
    description: "Pick from hundreds of built-in voices or clone your own. Filter by language, gender, and style.",
  },
  {
    number: "03",
    icon: Rocket,
    title: "Generate & Deploy",
    description: "Download your audio instantly or stream it directly through our blazing-fast API into your app.",
  },
];

function StepCard({ step, index }: { step: (typeof steps)[number]; index: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 40 }}
      animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
      transition={{ delay: index * 0.25, duration: 0.6, ease: [0.25, 0.4, 0.25, 1] }}
      className="relative flex flex-col items-center text-center md:items-center md:text-center"
    >
      {/* Number + Icon circle */}
      <div className="relative mb-6">
        <div
          className="w-24 h-24 rounded-full glass flex items-center justify-center mb-0 transition-all duration-700"
          style={{
            boxShadow: isInView
              ? "0 0 20px rgba(139, 92, 246, 0.3), 0 0 40px rgba(139, 92, 246, 0.15)"
              : "none",
          }}
        >
          {/* Pulsing ring when active */}
          {isInView && (
            <motion.div
              className="absolute inset-0 rounded-full"
              initial={{ opacity: 0.6, scale: 1 }}
              animate={{
                opacity: [0.6, 0],
                scale: [1, 1.4],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: "easeOut",
                delay: index * 0.25 + 0.3,
              }}
              style={{
                border: "2px solid rgba(139, 92, 246, 0.4)",
              }}
            />
          )}
          <step.icon className="h-8 w-8 text-primary" />
        </div>
        <motion.div
          className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-primary flex items-center justify-center"
          initial={{ scale: 0 }}
          animate={isInView ? { scale: 1 } : { scale: 0 }}
          transition={{ delay: index * 0.25 + 0.3, duration: 0.4, type: "spring", stiffness: 300 }}
        >
          <span className="font-mono text-xs font-bold text-white">{index + 1}</span>
        </motion.div>
      </div>

      <span className="font-mono text-4xl font-bold gradient-text mb-3 block">{step.number}</span>
      <h3 className="font-display font-semibold text-xl mb-3">{step.title}</h3>
      <p className="text-muted-foreground text-sm leading-relaxed max-w-xs">
        {step.description}
      </p>
    </motion.div>
  );
}

function ConnectingLine() {
  const lineRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: lineRef,
    offset: ["start center", "end center"],
  });

  const scaleX = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <div
      ref={lineRef}
      className="hidden md:block absolute top-12 left-[16.67%] right-[16.67%] h-px"
    >
      {/* Background track */}
      <div className="absolute inset-0 bg-border/30" />
      {/* Animated gradient fill */}
      <motion.div
        className="absolute inset-0 origin-left"
        style={{
          scaleX,
          background: "linear-gradient(90deg, rgba(139,92,246,0.6), rgba(99,102,241,0.6), rgba(139,92,246,0.6))",
        }}
      />
    </div>
  );
}

function MobileConnectingLine() {
  const lineRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: lineRef,
    offset: ["start center", "end center"],
  });

  const scaleY = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <div
      ref={lineRef}
      className="md:hidden absolute left-8 top-12 bottom-12 w-px"
    >
      {/* Background track */}
      <div className="absolute inset-0 bg-border/30" />
      {/* Animated gradient fill */}
      <motion.div
        className="absolute inset-0 origin-top"
        style={{
          scaleY,
          background: "linear-gradient(180deg, rgba(139,92,246,0.6), rgba(99,102,241,0.6), rgba(139,92,246,0.6))",
        }}
      />
    </div>
  );
}

export function HowItWorks() {
  return (
    <section className="py-24 sm:py-32 relative overflow-hidden">
      {/* Background accent */}
      <div className="absolute inset-0 pointer-events-none">
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] rounded-full blur-3xl opacity-30"
          style={{ background: "radial-gradient(ellipse, rgba(139,92,246,0.15), transparent 70%)" }}
        />
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-border bg-muted/50 text-xs font-medium text-muted-foreground mb-4">
            How It Works
          </div>
          <h2 className="heading-xl text-3xl sm:text-4xl lg:text-5xl">
            From Text to Voice{" "}
            <span className="gradient-text">in Seconds</span>
          </h2>
        </motion.div>

        {/* Desktop: 3-column grid with horizontal connecting line */}
        <div className="hidden md:grid md:grid-cols-3 gap-8 relative">
          <ConnectingLine />
          {steps.map((step, i) => (
            <StepCard key={step.number} step={step} index={i} />
          ))}
        </div>

        {/* Mobile: vertical layout with left-side connecting line */}
        <div className="md:hidden relative pl-16">
          <MobileConnectingLine />
          <div className="flex flex-col gap-12">
            {steps.map((step, i) => (
              <MobileStepCard key={step.number} step={step} index={i} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function MobileStepCard({ step, index }: { step: (typeof steps)[number]; index: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, x: 30 }}
      animate={isInView ? { opacity: 1, x: 0 } : { opacity: 0, x: 30 }}
      transition={{ delay: index * 0.2, duration: 0.5, ease: [0.25, 0.4, 0.25, 1] }}
      className="relative"
    >
      {/* Node dot on the vertical line -- centered on left-8 (2rem) from container, card starts at pl-16 (4rem) */}
      <motion.div
        className="absolute top-3 w-3 h-3 rounded-full bg-primary"
        style={{ left: "calc(-2rem - 0.375rem)" }}
        initial={{ scale: 0 }}
        animate={isInView ? { scale: 1 } : { scale: 0 }}
        transition={{ delay: index * 0.2 + 0.2, type: "spring", stiffness: 300 }}
      >
        {isInView && (
          <motion.div
            className="absolute inset-0 rounded-full"
            initial={{ opacity: 0.6, scale: 1 }}
            animate={{
              opacity: [0.6, 0],
              scale: [1, 2.5],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "easeOut",
              delay: index * 0.2 + 0.4,
            }}
            style={{
              border: "2px solid rgba(139, 92, 246, 0.5)",
            }}
          />
        )}
      </motion.div>

      <span className="font-mono text-3xl font-bold gradient-text mb-2 block">{step.number}</span>
      <h3 className="font-display font-semibold text-lg mb-2">{step.title}</h3>
      <p className="text-muted-foreground text-sm leading-relaxed max-w-xs">
        {step.description}
      </p>
    </motion.div>
  );
}
