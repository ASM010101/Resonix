"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { Check, Minus } from "lucide-react";
import { cn } from "@/lib/utils";

type CellValue = boolean | string;

interface ComparisonRow {
  feature: string;
  free: CellValue;
  pro: CellValue;
  enterprise: CellValue;
}

const rows: ComparisonRow[] = [
  { feature: "Characters / month", free: "10,000", pro: "1,000,000", enterprise: "Unlimited" },
  { feature: "Built-in voices", free: "20", pro: "200+", enterprise: "All" },
  { feature: "Languages", free: "3", pro: "50+", enterprise: "All" },
  { feature: "API access", free: "Basic", pro: "Full", enterprise: "Full" },
  { feature: "Voice cloning", free: false, pro: "5 voices", enterprise: "Unlimited" },
  { feature: "Real-time streaming", free: false, pro: true, enterprise: true },
  { feature: "Priority inference", free: false, pro: true, enterprise: true },
  { feature: "SSML support", free: false, pro: true, enterprise: true },
  { feature: "Custom models", free: false, pro: false, enterprise: true },
  { feature: "Dedicated infrastructure", free: false, pro: false, enterprise: true },
  { feature: "SLA guarantee", free: false, pro: false, enterprise: true },
  { feature: "Support", free: "Community", pro: "Email", enterprise: "Dedicated" },
];

function Cell({ value, highlight = false }: { value: CellValue; highlight?: boolean }) {
  if (typeof value === "boolean") {
    return (
      <div className="flex items-center justify-center">
        {value ? (
          <div
            className={cn(
              "w-5 h-5 rounded-full flex items-center justify-center",
              highlight
                ? "bg-primary/20 text-primary"
                : "bg-muted-foreground/10 text-muted-foreground/60"
            )}
          >
            <Check size={12} strokeWidth={3} />
          </div>
        ) : (
          <Minus size={16} className="text-muted-foreground/30" />
        )}
      </div>
    );
  }

  return (
    <span
      className={cn(
        "text-sm font-medium text-center block",
        highlight ? "text-primary" : "text-foreground"
      )}
    >
      {value}
    </span>
  );
}

export function PricingComparison() {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <section className="py-16 lg:py-24" ref={ref}>
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h2 className="heading-display text-3xl sm:text-4xl text-foreground mb-3">
            Full Plan <span className="gradient-text">Comparison</span>
          </h2>
          <p className="text-muted-foreground text-sm">
            See exactly what&apos;s included in each plan.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.15 }}
          className="glass border border-border rounded-2xl overflow-x-auto"
        >
          {/* Header */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-b border-border">
            <div className="p-5 col-span-1">
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Feature
              </span>
            </div>
            {["Free", "Pro", "Enterprise"].map((plan, i) => (
              <div
                key={plan}
                className={cn(
                  "p-5 text-center border-l border-border",
                  i === 1 && "bg-primary/5 border-primary/20"
                )}
              >
                <span
                  className={cn(
                    "font-display font-bold text-sm",
                    i === 1 ? "gradient-text" : "text-foreground"
                  )}
                >
                  {plan}
                </span>
              </div>
            ))}
          </div>

          {/* Rows */}
          {rows.map((row, rowIndex) => (
            <div
              key={row.feature}
              className={cn(
                "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4",
                rowIndex < rows.length - 1 && "border-b border-border",
                rowIndex % 2 === 1 && "bg-muted/20"
              )}
            >
              <div className="p-4 col-span-1 flex items-center">
                <span className="text-sm text-muted-foreground">{row.feature}</span>
              </div>
              <div className="p-4 border-l border-border flex items-center justify-center">
                <Cell value={row.free} />
              </div>
              <div className="p-4 border-l border-primary/20 bg-primary/5 flex items-center justify-center">
                <Cell value={row.pro} highlight />
              </div>
              <div className="p-4 border-l border-border flex items-center justify-center">
                <Cell value={row.enterprise} />
              </div>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
