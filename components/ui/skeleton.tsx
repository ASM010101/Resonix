"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  shimmer?: boolean;
}

function Skeleton({ className, shimmer = false, ...props }: SkeletonProps) {
  return (
    <div
      className={cn(
        "rounded-[var(--radius-md)]",
        shimmer ? "shimmer" : "bg-muted animate-pulse",
        className
      )}
      {...props}
    />
  );
}

export { Skeleton };
