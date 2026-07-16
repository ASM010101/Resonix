"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  [
    "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5",
    "text-xs font-medium leading-none",
    "border transition-colors duration-200",
    "select-none",
  ],
  {
    variants: {
      variant: {
        default: [
          "bg-primary/15 text-primary border-primary/20",
          "shadow-[0_0_8px_rgba(139,92,246,0.15)]",
        ],
        secondary: [
          "bg-secondary/15 text-secondary border-secondary/20",
          "shadow-[0_0_8px_rgba(6,182,212,0.15)]",
        ],
        outline: [
          "bg-transparent text-foreground border-border",
        ],
        success: [
          "bg-[var(--success)]/15 text-[var(--success)] border-[var(--success)]/25",
          "shadow-[0_0_8px_rgba(16,185,129,0.15)]",
        ],
        warning: [
          "bg-amber-500/15 text-amber-500 border-amber-500/25",
          "shadow-[0_0_8px_rgba(245,158,11,0.15)]",
        ],
        destructive: [
          "bg-destructive/15 text-destructive border-destructive/25",
          "shadow-[0_0_8px_rgba(239,68,68,0.15)]",
        ],
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant, ...props }, ref) => (
    <span ref={ref} className={cn(badgeVariants({ variant }), className)} {...props} />
  )
);
Badge.displayName = "Badge";

export { Badge, badgeVariants };
