import type { Metadata, Viewport } from "next";
import { ThemeProvider } from "@/components/theme-provider";
import { SonnerProvider } from "@/components/sonner-provider";
import { QueryProvider } from "@/components/query-provider";
import { inter, sora, jetbrains, fraunces, instrumentSans } from "@/lib/fonts";
import { ClerkProvider } from "@clerk/nextjs";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Resonix — Voice AI Platform",
    template: "%s | Resonix",
  },
  description:
    "Generate, clone, and stream lifelike AI voices at scale. The most powerful open-source voice AI platform for developers, creators, and businesses.",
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
    url: "https://resonix.ai",
    siteName: "Resonix",
    title: "Resonix — Voice AI Platform",
    description:
      "Generate, clone, and stream lifelike AI voices at scale.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Resonix — Voice AI Platform",
    description: "Generate, clone, and stream lifelike AI voices at scale.",
    creator: "@resonix",
  },
  icons: {
    icon: "/favicon.ico",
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
    // Loud, not silent: a production deployment with no real Clerk key means
    // every "Sign in" / "Sign up" flow is non-functional. Fail visibly in logs
    // rather than quietly rendering a broken auth experience to real users.
    console.error(
      "\n❌ NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY is not set in production. " +
      "Authentication will not work. Set this environment variable before deploying.\n"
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
