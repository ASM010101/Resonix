"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X } from "lucide-react";
import { useUser } from "@clerk/nextjs";

const navLinks = [
  { label: "Voices", href: "#features" },
  { label: "Playground", href: "#playground" },
  { label: "Pricing", href: "#pricing" },
  { label: "Docs", href: "/docs" },
];

const hasClerk = !!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  // useUser() is safe to call even without Clerk configured — it just never
  // resolves to signed-in, so isSignedIn stays false and the CTA falls back
  // to the sign-in/sign-up links.
  const { isSignedIn } = useUser();
  const loginUrl = hasClerk ? "/login" : "/studio";
  const signupUrl = hasClerk ? "/signup" : "/studio";

  return (
    <>
      <header className="fixed top-0 inset-x-0 z-[70] font-instrument">
        <div className="max-w-6xl mx-auto px-5 md:px-10 pt-4">
          <div className="flex items-center justify-between rounded-full border border-[#d9b99a]/90 bg-[#fcf3e7]/80 backdrop-blur-xl px-4 md:px-6 py-[9px] shadow-[0_10px_36px_rgba(91,49,21,0.10)]">
            
            {/* Brand Logo */}
            <div className="flex items-center gap-8">
              <Link href="/" className="flex items-center gap-2.5 group">
                <div className="w-7 h-7 rounded-[11px] bg-[#21130c] text-[#f8e4ce] flex items-center justify-center text-[11.8px] font-bold transition-transform group-hover:scale-105">
                  ⟐
                </div>
                <span className="font-fraunces font-bold tracking-tight text-lg text-[#22150f]">
                  Resonix
                </span>
              </Link>

              {/* Desktop nav links */}
              <nav className="hidden md:flex items-center gap-7 text-[13.6px] font-medium text-[#503121]">
                {navLinks.map((link) => (
                  <a
                    key={link.label}
                    href={link.href}
                    className="hover:text-[#1d120c] transition-colors"
                  >
                    {link.label}
                  </a>
                ))}
              </nav>
            </div>

            {/* Right actions */}
            <div className="flex items-center gap-3">
              {isSignedIn ? (
                <Link
                  href="/studio"
                  className="px-4 py-2 rounded-full bg-[#1f120b] text-[#fbe8d3] text-[13.15px] font-semibold hover:bg-black transition-colors"
                >
                  Go to Studio
                </Link>
              ) : (
                <>
                  <Link
                    href={loginUrl}
                    className="hidden sm:block text-[13.5px] font-semibold text-[#4b2d1d] hover:text-[#20110a] transition-colors"
                  >
                    Sign in
                  </Link>
                  <Link
                    href={signupUrl}
                    className="px-4 py-2 rounded-full bg-[#1f120b] text-[#fbe8d3] text-[13.15px] font-semibold hover:bg-black transition-colors"
                  >
                    Start free
                  </Link>
                </>
              )}

              {/* Mobile menu trigger */}
              <button
                type="button"
                onClick={() => setMobileOpen(!mobileOpen)}
                className="p-1.5 rounded-full md:hidden text-[#4b2d1d] hover:bg-[#f3e0cc] transition-colors"
                aria-label="Toggle Menu"
              >
                {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>

          </div>
        </div>
      </header>

      {/* Mobile nav panel dropdown */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="fixed top-24 inset-x-0 z-[60] px-5 md:hidden font-instrument"
          >
            <div className="rounded-[28px] border border-[#d9b99a]/90 bg-[#fcf3e7]/95 shadow-[0_15px_40px_rgba(91,49,21,0.15)] px-6 py-5 flex flex-col gap-4">
              {navLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="text-[14.5px] font-semibold text-[#503121] hover:text-[#1d120c] py-1 border-b border-[#eecfb0]/40"
                >
                  {link.label}
                </a>
              ))}
              <div className="flex items-center justify-between pt-2">
                {isSignedIn ? (
                  <Link
                    href="/studio"
                    onClick={() => setMobileOpen(false)}
                    className="px-5 py-2.5 rounded-full bg-[#1f120b] text-[#fbe8d3] text-[13.15px] font-semibold"
                  >
                    Go to Studio
                  </Link>
                ) : (
                  <>
                    <Link
                      href={loginUrl}
                      onClick={() => setMobileOpen(false)}
                      className="text-[14px] font-bold text-[#4b2d1d] hover:text-[#20110a]"
                    >
                      Sign in
                    </Link>
                    <Link
                      href={signupUrl}
                      onClick={() => setMobileOpen(false)}
                      className="px-5 py-2.5 rounded-full bg-[#1f120b] text-[#fbe8d3] text-[13.15px] font-semibold"
                    >
                      Start free
                    </Link>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
