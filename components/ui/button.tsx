"use client";

import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  [
    "inline-flex items-center justify-center gap-2 whitespace-nowrap",
    "rounded-[var(--radius-md)] font-medium text-sm",
    "transition-all duration-200 ease-out",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
    "disabled:pointer-events-none disabled:opacity-40",
    "select-none cursor-pointer",
  ],
  {
    variants: {
      variant: {
        default: [
          "bg-[var(--gradient-primary)] bg-[image:var(--gradient-primary)]",
          "text-primary-foreground",
          "shadow-[0_2px_12px_rgba(139,92,246,0.25)]",
          "hover:shadow-[0_0_20px_rgba(139,92,246,0.45),0_0_40px_rgba(139,92,246,0.15)]",
          "hover:brightness-110 hover:-translate-y-px",
          "active:translate-y-0 active:brightness-100",
        ],
        secondary: [
          "bg-secondary text-secondary-foreground",
          "shadow-[0_2px_8px_rgba(6,182,212,0.15)]",
          "hover:bg-secondary/90 hover:shadow-[0_0_16px_rgba(6,182,212,0.35)]",
          "hover:-translate-y-px active:translate-y-0",
        ],
        outline: [
          "border border-border bg-transparent text-foreground",
          "backdrop-blur-sm",
          "hover:bg-accent hover:text-accent-foreground hover:border-primary/40",
          "hover:-translate-y-px active:translate-y-0",
        ],
        ghost: [
          "bg-transparent text-foreground",
          "hover:bg-accent hover:text-accent-foreground",
        ],
        destructive: [
          "bg-destructive text-destructive-foreground",
          "shadow-[0_2px_8px_rgba(239,68,68,0.20)]",
          "hover:bg-destructive/90 hover:shadow-[0_0_16px_rgba(239,68,68,0.35)]",
          "hover:-translate-y-px active:translate-y-0",
        ],
        link: [
          "bg-transparent text-primary underline-offset-4",
          "hover:underline hover:text-primary/80",
          "p-0 h-auto",
        ],
      },
      size: {
        sm: "h-8 px-3 text-xs gap-1.5",
        md: "h-10 px-4 text-sm",
        lg: "h-12 px-6 text-base gap-2.5",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "md",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant,
      size,
      asChild = false,
      loading = false,
      disabled,
      leftIcon,
      rightIcon,
      children,
      ...props
    },
    ref
  ) => {
    // When `asChild` is used, Radix `Slot` requires exactly one React element
    // child. Injecting icon/loading siblings would produce multiple children
    // and throw `React.Children.only`, so we pass `children` through untouched
    // and let the consumer compose their own content.
    if (asChild) {
      return (
        <Slot
          ref={ref}
          className={cn(buttonVariants({ variant, size }), className)}
          {...props}
        >
          {children}
        </Slot>
      );
    }

    return (
      <button
        ref={ref}
        className={cn(buttonVariants({ variant, size }), className)}
        disabled={disabled || loading}
        {...props}
      >
        {loading ? (
          <Loader2 className="animate-spin" size={size === "sm" ? 14 : size === "lg" ? 18 : 16} />
        ) : (
          leftIcon
        )}
        {children}
        {!loading && rightIcon}
      </button>
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
