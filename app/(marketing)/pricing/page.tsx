import type { Metadata } from "next";
import { Navbar } from "@/components/marketing/navbar";
import { Pricing } from "@/components/marketing/pricing";
import { Footer } from "@/components/marketing/footer";

export const metadata: Metadata = { title: "Pricing — Resonix" };

export default function PricingPage() {
  return (
    <main className="relative overflow-x-hidden">
      <Navbar />
      <div className="pt-16">
        <Pricing />
      </div>
      <Footer />
    </main>
  );
}
