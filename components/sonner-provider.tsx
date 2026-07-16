"use client";

import { useTheme } from "next-themes";
import { Toaster } from "sonner";

export function SonnerProvider() {
  const { resolvedTheme } = useTheme();

  return (
    <Toaster
      theme={resolvedTheme === "dark" ? "dark" : "light"}
      position="bottom-right"
      toastOptions={{
        classNames: {
          toast:
            "glass border border-border text-foreground font-sans text-sm",
          title: "font-medium text-foreground",
          description: "text-muted-foreground",
          actionButton: "bg-primary text-primary-foreground",
          cancelButton: "bg-muted text-muted-foreground",
          closeButton:
            "border-border text-muted-foreground hover:text-foreground",
        },
      }}
    />
  );
}
