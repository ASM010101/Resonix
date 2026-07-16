"use client";

import * as React from "react";
import * as ProgressPrimitive from "@radix-ui/react-progress";
import { cn } from "@/lib/utils";

interface ProgressProps
  extends React.ComponentPropsWithoutRef<typeof ProgressPrimitive.Root> {
  showValue?: boolean;
}

const Progress = React.forwardRef<
  React.ElementRef<typeof ProgressPrimitive.Root>,
  ProgressProps
>(({ className, value, showValue = false, ...props }, ref) => (
  <div className="flex items-center gap-3 w-full">
    <ProgressPrimitive.Root
      ref={ref}
      className={cn(
        "relative flex-1 h-2 overflow-hidden rounded-full bg-[var(--muted)]",
        className
      )}
      value={value}
      {...props}
    >
      <ProgressPrimitive.Indicator
        className={cn(
          "h-full w-full flex-1 rounded-full",
          "bg-[image:var(--gradient-primary)]",
          "transition-transform duration-500 ease-out",
          "shadow-[0_0_8px_rgba(139,92,246,0.4)]"
        )}
        style={{ transform: `translateX(-${100 - (value ?? 0)}%)` }}
      />
    </ProgressPrimitive.Root>
    {showValue && (
      <span className="text-xs tabular-nums text-muted-foreground w-9 text-right shrink-0">
        {Math.round(value ?? 0)}%
      </span>
    )}
  </div>
));
Progress.displayName = ProgressPrimitive.Root.displayName;

export { Progress };
