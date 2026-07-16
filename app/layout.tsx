import type { Metadata, Viewport } from "next";
import { ThemeProvider } from "@/components/theme-provider";
import { SonnerProvider } from "@/components/sonner-provider";
import { QueryProvider } from "@/components/query-provider";
import { inter, sora, jetbrains, fraunces, instrumentSans } from "@/lib/fonts";
import { ClerkProvider } from "@clerk/nextjs";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? "https://resonix.ai"),
  title: {
    default: "Resonix — Voice AI Platform",
    template: "%s | Resonix",
  },
  description:
    "Generate, clone, and stream AI speech through a browser workspace and authenticated REST API.",
  keywords: [
    "voice AI",
    "text to speech",
    "voice cloning",
    "TTS",
    "AI voice generator",
    "speech synthesis",
    "voice API",
  ],
  authors: [{ name: "Resonix" }],
  creator: "Resonix",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    siteName: "Resonix",
    title: "Resonix — Voice AI Platform",
    description: "Generate, clone, and stream AI speech with Resonix.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Resonix — Voice AI Platform",
    description: "Generate, clone, and stream AI speech with Resonix.",
  },
  icons: {
    icon: "/icon.svg",
  },
  manifest: "/site.webmanifest",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F5F4FF" },
    { media: "(prefers-color-scheme: dark)", color: "#07070E" },
  ],
  width: "device-width",
  initialScale: 1,
};

// A syntactically-valid but non-functional Clerk publishable key. ClerkProvider
// requires *some* key to mount without throwing, even when auth is fully
// disabled (local dev with no Clerk account configured). It authenticates
// against nothing — Clerk's own servers will reject every request made with it.
const PLACEHOLDER_CLERK_KEY = "pk_test_dm94ZW50cmEtYWktcGxhY2Vob2xkZXIuY2xlcmsuYWNjb3VudHMuZGV2JA==";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const publishableKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;

  if (!publishableKey && process.env.NODE_ENV === "production") {
    throw new Error(
      "NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY is required in production",
    );
  }

  return (
    <ClerkProvider publishableKey={publishableKey || PLACEHOLDER_CLERK_KEY}>
      <html
        lang="en"
        suppressHydrationWarning
        className={`${inter.variable} ${sora.variable} ${jetbrains.variable} ${fraunces.variable} ${instrumentSans.variable}`}
      >
        <body className="antialiased font-sans">
          <ThemeProvider
            attribute="class"
            defaultTheme="dark"
            enableSystem
            disableTransitionOnChange={false}
          >
            <QueryProvider>
              {children}
            </QueryProvider>
            <SonnerProvider />
          </ThemeProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
