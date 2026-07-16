"use client";

import * as React from "react";
import * as SliderPrimitive from "@radix-ui/react-slider";
import { cn } from "@/lib/utils";

interface SliderProps extends React.ComponentPropsWithoutRef<typeof SliderPrimitive.Root> {
  showValue?: boolean;
  formatValue?: (value: number) => string;
}

const Slider = React.forwardRef<
  React.ElementRef<typeof SliderPrimitive.Root>,
  SliderProps
>(({ className, value, defaultValue, showValue = false, formatValue, ...props }, ref) => {
  const currentValue = value ?? defaultValue ?? [0];
  const displayVal = Array.isArray(currentValue) ? currentValue[0] : currentValue;
  const min = props.min ?? 0;
  const max = props.max ?? 100;
  const fillPercent = ((displayVal - min) / (max - min)) * 100;

  return (
    <div className="flex items-center gap-3 w-full">
      <SliderPrimitive.Root
        ref={ref}
        className={cn(
          "relative flex flex-1 touch-none select-none items-center",
          "cursor-pointer",
          className
        )}
        value={value}
        defaultValue={defaultValue}
        {...props}
      >
        <SliderPrimitive.Track className="relative h-1.5 w-full grow overflow-hidden rounded-full bg-[var(--muted)]">
          <SliderPrimitive.Range
            className="absolute h-full rounded-full bg-[image:var(--gradient-primary)] shadow-[0_0_6px_rgba(139,92,246,0.35)]"
            style={{ width: `${fillPercent}%` }}
          />
        </SliderPrimitive.Track>
        <SliderPrimitive.Thumb
          className={cn(
            "block h-4 w-4 rounded-full",
            "bg-[var(--gradient-primary)] bg-[image:var(--gradient-primary)]",
            "border-2 border-primary-foreground/20",
            "shadow-[0_0_10px_rgba(139,92,246,0.5)]",
            "transition-shadow duration-200",
            "hover:shadow-[0_0_16px_rgba(139,92,246,0.7)]",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
            "disabled:pointer-events-none disabled:opacity-50"
          )}
        />
      </SliderPrimitive.Root>
      {showValue && (
        <span className="text-xs tabular-nums text-muted-foreground w-9 text-right shrink-0">
          {formatValue ? formatValue(displayVal) : displayVal}
        </span>
      )}
    </div>
  );
});
Slider.displayName = SliderPrimitive.Root.displayName;

export { Slider };
