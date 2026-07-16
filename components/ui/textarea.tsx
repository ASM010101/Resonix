"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  hint?: string;
  maxCount?: number;
}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, label, error, hint, maxCount, id, value, onChange, ...props }, ref) => {
    const [count, setCount] = React.useState<number>(
      typeof value === "string" ? value.length : 0
    );
    const textareaId = id ?? (label ? label.toLowerCase().replace(/\s+/g, "-") : undefined);

    const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      setCount(e.target.value.length);
      onChange?.(e);
    };

    return (
      <div className="flex flex-col gap-1.5 w-full">
        {label && (
          <label
            htmlFor={textareaId}
            className="text-sm font-medium text-foreground"
          >
            {label}
          </label>
        )}
        <textarea
          id={textareaId}
          ref={ref}
          value={value}
          onChange={handleChange}
          className={cn(
            "w-full min-h-[100px] rounded-[var(--radius-md)] bg-[var(--input)] text-foreground text-sm",
            "border border-border placeholder:text-muted-foreground",
            "px-3 py-2.5 resize-y",
            "transition-all duration-200",
            "outline-none",
            "focus:border-primary/60 focus:ring-2 focus:ring-primary/20",
            "disabled:pointer-events-none disabled:opacity-40",
            "backdrop-blur-sm",
            error && "border-destructive/60 focus:border-destructive focus:ring-destructive/20",
            className
          )}
          maxLength={maxCount}
          {...props}
        />
        <div className="flex items-start justify-between gap-2">
          <div>
            {error && <p className="text-xs text-destructive">{error}</p>}
            {hint && !error && <p className="text-xs text-muted-foreground">{hint}</p>}
          </div>
          {maxCount !== undefined && (
            <p
              className={cn(
                "text-xs tabular-nums shrink-0 ml-auto",
                count >= maxCount ? "text-destructive" : "text-muted-foreground"
              )}
            >
              {count}/{maxCount}
            </p>
          )}
        </div>
      </div>
    );
  }
);
Textarea.displayName = "Textarea";

export { Textarea };
