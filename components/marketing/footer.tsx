import Link from "next/link";
import { Github, Globe, MessageSquare } from "lucide-react";

const links: Record<string, { label: string; href: string }[]> = {
  Product: [
    { label: "Studio", href: "/studio" },
    { label: "Voice Library", href: "/voices" },
    { label: "Voice Cloning", href: "/voice-lab" },
    { label: "API Reference", href: "/docs" },
    { label: "Pricing", href: "/pricing" },
  ],
  Developers: [
    { label: "Documentation", href: "/docs" },
    { label: "API Reference", href: "/docs#api" },
    { label: "SDKs", href: "/docs#sdks" },
    { label: "Status", href: "/docs#status" },
    { label: "Changelog", href: "/docs#changelog" },
  ],
  Company: [
    { label: "About", href: "#" },
    { label: "Blog", href: "#" },
    { label: "Careers", href: "#" },
    { label: "Press", href: "#" },
    { label: "Contact", href: "#" },
  ],
  Legal: [
    { label: "Privacy Policy", href: "/privacy" },
    { label: "Terms of Service", href: "/terms" },
    { label: "Cookie Policy", href: "/cookies" },
  ],
};

export function Footer() {
  return (
    <footer className="bg-[#f6efe5] border-t border-[#e1c9af] font-instrument">
      <div className="mx-auto max-w-6xl px-6 md:px-10 py-16">
        
        {/* Link Columns */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-10 mb-12">
          {/* Brand Col */}
          <div className="md:col-span-1">
            <Link href="/" className="flex items-center gap-2.5 mb-4 group">
              <div className="w-7 h-7 rounded-[11px] bg-[#21130c] text-[#f8e4ce] flex items-center justify-center text-[11.8px] font-bold">
                ⟐
              </div>
              <span className="font-fraunces font-bold text-lg text-[#23140c]">
                Resonix
              </span>
            </Link>
            <p className="text-sm text-[#6d4229] leading-relaxed max-w-[220px]">
              The voice layer for the internet. San Francisco • Lisbon.
            </p>
          </div>

          {/* Links */}
          {Object.entries(links).map(([title, items]) => (
            <div key={title}>
              <h4 className="text-[13px] font-bold uppercase tracking-wider text-[#2b1810] mb-4">
                {title}
              </h4>
              <ul className="space-y-2.5">
                {items.map((item) => (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      className="text-sm text-[#6b3f26] hover:text-[#23140c] transition-colors font-medium"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-[#e1c8af] flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-[#95644a] font-semibold">
            © 2026 Resonix Labs, Inc. All rights reserved.
          </p>
          <div className="flex items-center gap-3">
            <a
              href="https://github.com/resonix-ai"
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub"
              className="p-2 rounded-full border border-[#d9b99a]/50 text-[#6b3f26] hover:text-[#23140c] hover:bg-[#ebd4be]/40 transition-all"
            >
              <Github className="h-4 w-4" />
            </a>
            <a
              href="https://discord.gg/resonix"
              target="_blank"
              rel="noreferrer"
              aria-label="Discord"
              className="p-2 rounded-full border border-[#d9b99a]/50 text-[#6b3f26] hover:text-[#23140c] hover:bg-[#ebd4be]/40 transition-all"
            >
              <MessageSquare className="h-4 w-4" />
            </a>
            <Link
              href="/"
              aria-label="Website"
              className="p-2 rounded-full border border-[#d9b99a]/50 text-[#6b3f26] hover:text-[#23140c] hover:bg-[#ebd4be]/40 transition-all"
            >
              <Globe className="h-4 w-4" />
            </Link>
          </div>
        </div>

      </div>
    </footer>
  );
}
