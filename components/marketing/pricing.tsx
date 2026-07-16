"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Check, Sparkles, Zap, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { useAuth } from "@clerk/nextjs";

const hasClerk = !!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;

/**
 * ClerkProvider is always mounted in the root layout (falling back to a
 * placeholder publishable key when none is configured), so calling Clerk's
 * hooks directly is always safe — isSignedIn just stays false without real keys.
 */
function useSafeAuth(): { isSignedIn: boolean | undefined } {
  return useAuth();
}

const plans = [
  {
    name: "Build",
    description: "Perfect for experimenting",
    monthlyPrice: 0,
    yearlyPrice: 0,
    cta: "Start Free",
    ctaVariant: "outline" as const,
    href: "/signup",
    highlighted: false,
    priceKey: null,
    features: [
      "10,000 characters / month",
      "20 built-in voices",
      "3 languages",
      "Basic API access",
      "Community support",
      "Standard inference speed",
    ],
  },
  {
    name: "Scale",
    description: "For creators & developers",
    monthlyPrice: 19,
    yearlyPrice: 15,
    cta: "Start Pro",
    ctaVariant: "default" as const,
    href: "/signup?plan=pro",
    highlighted: true,
    badge: "Most Popular",
    priceKey: "pro",
    features: [
      "1,000,000 characters / month",
      "200+ built-in voices",
      "50+ languages",
      "Voice cloning (5 voices)",
      "Priority inference speed",
      "Full API access",
      "Email support",
      "Usage analytics",
    ],
  },
  {
    name: "Harbor",
    description: "For teams at scale",
    monthlyPrice: null,
    yearlyPrice: null,
    cta: "Contact Sales",
    ctaVariant: "outline" as const,
    href: "mailto:sales@resonix.ai",
    highlighted: false,
    priceKey: null,
    features: [
      "Unlimited characters",
      "All voices & languages",
      "Unlimited voice cloning",
      "Custom model fine-tuning",
      "Dedicated inference cluster",
      "99.99% SLA",
      "Priority 24/7 support",
      "Custom integrations",
    ],
  },
];

export function Pricing() {
  const [yearly, setYearly] = useState(false);
  const [loading, setLoading] = useState<string | null>(null);
  const { isSignedIn } = useSafeAuth();
  const router = useRouter();

  const handleCheckout = async (priceKey: string) => {
    if (hasClerk && !isSignedIn) {
      router.push(`/signup?plan=${priceKey}`);
      return;
    } else if (!hasClerk) {
      router.push("/studio");
      return;
    }

    setLoading(priceKey);
    try {
      const priceId = yearly
        ? process.env.NEXT_PUBLIC_STRIPE_PRO_YEARLY_PRICE_ID
        : process.env.NEXT_PUBLIC_STRIPE_PRO_MONTHLY_PRICE_ID;

      if (!priceId) {
        toast.error("Stripe price ID is not configured in environment variables.");
        return;
      }

      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ priceId }),
      });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        toast.error(data.error || "Failed to start checkout");
      }
    } catch {
      toast.error("Failed to start checkout");
    } finally {
      setLoading(null);
    }
  };

  return (
    <section id="pricing" className="relative bg-[#f6efe5] py-24 sm:py-32 font-instrument">
      <div className="mx-auto max-w-6xl px-6 md:px-10 relative z-10">
        
        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[#d2874c]/30 bg-[#fbf2e6] text-xs font-bold text-[#b4683d] mb-4">
            Pricing Plans
          </div>
          <h2 className="font-fraunces font-display text-[42px] md:text-[53px] leading-tight tracking-tight mb-4 text-[#25170e]">
            Simple usage pricing.
          </h2>
          <p className="text-[#5a3c28] text-base sm:text-lg max-w-2xl mx-auto font-medium">
            Start free. Scale as you grow. No surprises.
          </p>

          {/* Toggle */}
          <div className="mt-8 inline-flex items-center gap-3 p-1 rounded-full bg-[#fbf2e6] border border-[#e2c6aa]">
            <button
              type="button"
              onClick={() => setYearly(false)}
              className={cn(
                "px-5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer",
                !yearly ? "bg-[#20130c] text-[#fbe9d7]" : "text-[#7a4a2e]"
              )}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setYearly(true)}
              className={cn(
                "px-5 py-1.5 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer",
                yearly ? "bg-[#20130c] text-[#fbe9d7]" : "text-[#7a4a2e]"
              )}
            >
              Yearly
              <span className="text-[10px] text-emerald-600 font-extrabold">-20%</span>
            </button>
          </div>
        </motion.div>

        {/* Pricing Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch mt-10">
          {plans.map((plan, i) => (
            <motion.div
              key={plan.name}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1, duration: 0.5 }}
              className={cn(
                "relative rounded-[24px] p-8 border flex flex-col transition-all duration-300",
                plan.highlighted
                  ? "border-[#d2874c] bg-[#fff6ea] shadow-[0_20px_60px_rgba(168,83,30,0.11)] md:scale-105 z-10"
                  : "border-[#e2c6aa] bg-[#fdf4e8] hover:shadow-md"
              )}
            >
              {plan.badge && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                  <Badge className="gap-1 px-3.5 py-1 bg-[#20130c] border border-[#d2874c]/30 text-[#fbe9d7] hover:bg-[#20130c] shadow-lg rounded-full font-bold text-[10px] uppercase tracking-wider">
                    <Sparkles className="h-3 w-3 text-amber-400" />
                    {plan.badge}
                  </Badge>
                </div>
              )}

              <div className="mb-6">
                <div className="text-[12.3px] uppercase tracking-wider text-[#a8643b] font-bold">
                  {plan.name}
                </div>
                <p className="text-[#5a3c28] text-sm mt-1.5 font-medium">{plan.description}</p>
              </div>

              <div className="mb-6">
                {plan.monthlyPrice !== null ? (
                  <div className="flex items-end gap-1 text-[#231610]">
                    <span className="text-5xl font-fraunces font-extrabold tracking-tight">
                      ${yearly ? plan.yearlyPrice : plan.monthlyPrice}
                    </span>
                    <span className="text-sm font-semibold text-[#7a4a2e] mb-2">/month</span>
                  </div>
                ) : (
                  <div className="text-5xl font-fraunces font-extrabold tracking-tight text-[#231610]">
                    Custom
                  </div>
                )}
                {yearly && plan.monthlyPrice !== null && plan.monthlyPrice > 0 && (
                  <p className="text-xs text-[#7b4b2e] mt-1 font-semibold">
                    Billed ${plan.yearlyPrice! * 12}/year
                  </p>
                )}
              </div>

              {/* Action Buttons */}
              <div className="mb-6">
                {plan.priceKey ? (
                  <Button
                    type="button"
                    disabled={loading === plan.priceKey}
                    onClick={() => handleCheckout(plan.priceKey!)}
                    className={cn(
                      "w-full rounded-full py-6 text-[13.6px] font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-sm",
                      plan.highlighted
                        ? "bg-[#20130c] text-[#fbe9d7] hover:bg-black"
                        : "border border-[#d7b392] text-[#3d2517] bg-[#fcf0e2] hover:bg-[#f5e3cf]"
                    )}
                  >
                    {loading === plan.priceKey ? (
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    ) : null}
                    {plan.cta}
                    {plan.highlighted && !loading && <Zap className="h-4 w-4 text-amber-400 fill-amber-400" />}
                  </Button>
                ) : (
                  <Link href={hasClerk ? plan.href : "/studio"} className="w-full">
                    <Button
                      type="button"
                      className={cn(
                        "w-full rounded-full py-6 text-[13.6px] font-bold transition-all cursor-pointer flex items-center justify-center shadow-sm",
                        plan.highlighted
                          ? "bg-[#20130c] text-[#fbe9d7] hover:bg-black"
                          : "border border-[#d7b392] text-[#3d2517] bg-[#fcf0e2] hover:bg-[#f5e3cf]"
                      )}
                    >
                      {plan.cta}
                    </Button>
                  </Link>
                )}
              </div>

              {/* Perks / Features */}
              <ul className="space-y-3 flex-1">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2.5 text-sm font-semibold text-[#553625]">
                    <Check className="h-4 w-4 text-[#a8643b] mt-0.5 shrink-0" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>

        <div className="mt-8 text-center text-xs sm:text-[13.3px] text-[#7b4b2e] font-semibold">
          Volume discounts after 250k minutes/mo. Enterprise egress included.
        </div>

      </div>
    </section>
  );
}
