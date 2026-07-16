import { Navbar } from "@/components/marketing/navbar";
import { CoastalScrollTheater } from "@/components/marketing/coastal-scroll-theater";
import { SocialProof } from "@/components/marketing/social-proof";
import { Features } from "@/components/marketing/features";
import { VoicePlayground } from "@/components/marketing/voice-playground";
import { UseCases } from "@/components/marketing/use-cases";
import { ApiShowcase } from "@/components/marketing/api-showcase";
import { ModelShowcase } from "@/components/marketing/model-showcase";
import { Pricing } from "@/components/marketing/pricing";
import { Testimonials } from "@/components/marketing/testimonials";
import { CtaSection } from "@/components/marketing/cta-section";
import { Footer } from "@/components/marketing/footer";

export default function LandingPage() {
  return (
    <main className="relative bg-[#f6efe5] min-h-screen text-[#201610]" style={{ overflowX: "clip" }}>
      <Navbar />
      <CoastalScrollTheater />
      <SocialProof />
      <Features />
      <VoicePlayground />
      <UseCases />
      <ApiShowcase />
      <ModelShowcase />
      <Pricing />
      <Testimonials />
      <CtaSection />
      <Footer />
    </main>
  );
}
