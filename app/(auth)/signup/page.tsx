"use client"

import { useSignUp, useAuth } from "@clerk/nextjs"
import { useRouter } from "next/navigation"
import { useState, useRef, useEffect, useCallback } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { motion, AnimatePresence } from "framer-motion"
import { Mail, Lock, Eye, EyeOff, User, RefreshCw } from "lucide-react"
import { toast } from "sonner"
import Link from "next/link"
import { cn, suggestEmailCorrection } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

/* ── Schemas ─────────────────────────────────────────────────────────────── */
const signupSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Must contain an uppercase letter")
    .regex(/[0-9]/, "Must contain a number"),
  terms: z.literal(true, {
    errorMap: () => ({ message: "You must accept the terms to continue" }),
  }),
})
type SignupForm = z.infer<typeof signupSchema>

/* ── Password strength helper ────────────────────────────────────────────── */
function getPasswordStrength(pw: string): { score: number; label: string; color: string } {
  if (!pw) return { score: 0, label: "", color: "" }
  let score = 0
  if (pw.length >= 8) score++
  if (/[A-Z]/.test(pw)) score++
  if (/[0-9]/.test(pw)) score++
  if (/[^A-Za-z0-9]/.test(pw)) score++
  const levels = [
    { score: 1, label: "Weak", color: "#EF4444" },
    { score: 2, label: "Fair", color: "#F97316" },
    { score: 3, label: "Good", color: "#EAB308" },
    { score: 4, label: "Strong", color: "#22C55E" },
  ]
  return levels[Math.min(score, 4) - 1] ?? { score: 0, label: "", color: "" }
}

/* ── Framer variants ─────────────────────────────────────────────────────── */
const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: "easeOut" as const, delay: i * 0.065 },
  }),
}

/* ── Component ───────────────────────────────────────────────────────────── */
export default function SignupPage() {
  const { signUp, setActive, isLoaded } = useSignUp()
  const { isLoaded: authLoaded, isSignedIn } = useAuth()
  const router = useRouter()

  // Redirect already-authenticated users
  useEffect(() => {
    if (authLoaded && isSignedIn) router.replace("/studio")
  }, [authLoaded, isSignedIn, router])

  const [step, setStep] = useState<"form" | "verify">("form")
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [emailSuggestion, setEmailSuggestion] = useState<string | null>(null)
  const [verifyLoading, setVerifyLoading] = useState(false)
  const [registeredEmail, setRegisteredEmail] = useState("")

  /* OTP state: 6-digit code as string array */
  const [otp, setOtp] = useState<string[]>(["", "", "", "", "", ""])
  const otpRefs = useRef<(HTMLInputElement | null)[]>([])

  /* Resend countdown */
  const [resendSeconds, setResendSeconds] = useState(60)
  const [resending, setResending] = useState(false)

  useEffect(() => {
    if (step !== "verify") return
    setResendSeconds(60)
    const interval = setInterval(() => {
      setResendSeconds((s) => {
        if (s <= 1) { clearInterval(interval); return 0 }
        return s - 1
      })
    }, 1000)
    return () => clearInterval(interval)
  }, [step])

  /* Form */
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<SignupForm>({
    resolver: zodResolver(signupSchema),
    defaultValues: { terms: false as unknown as true },
  })

  const watchedPassword = watch("password", "")
  const watchedEmail = watch("email", "")
  const strength = getPasswordStrength(watchedPassword ?? "")

  // Email typo detection — only check when field is blurred (tracked via state)
  const [emailBlurred, setEmailBlurred] = useState(false)
  useEffect(() => {
    if (!emailBlurred) return
    setEmailSuggestion(suggestEmailCorrection(watchedEmail ?? ""))
  }, [watchedEmail, emailBlurred])

  /* ── Step 1: Create account ──────────────────────────────────────────── */
  async function onSubmit(data: SignupForm) {
    if (!isLoaded || !signUp) return
    setLoading(true)
    try {
      await signUp.create({
        emailAddress: data.email,
        password: data.password,
        firstName: data.name.split(" ")[0],
        lastName: data.name.split(" ").slice(1).join(" ") || undefined,
      })
      await signUp.prepareEmailAddressVerification({ strategy: "email_code" })
      setRegisteredEmail(data.email)
      setStep("verify")
    } catch (err: unknown) {
      const msg =
        (err as { errors?: { message?: string }[] })?.errors?.[0]?.message ??
        "Could not create account. Please try again."
      toast.error(msg)
    } finally {
      setLoading(false)
    }
  }

  /* ── Step 2: Verify OTP ──────────────────────────────────────────────── */
  async function handleVerify() {
    if (!isLoaded || !signUp || !setActive) return
    const code = otp.join("")
    if (code.length < 6) { toast.error("Please enter the full 6-digit code."); return }
    setVerifyLoading(true)
    try {
      const result = await signUp.attemptEmailAddressVerification({ code })
      if (result.status === "complete") {
        await setActive({ session: result.createdSessionId })
        router.push("/studio")
      } else {
        toast.error("Verification incomplete. Please try again.")
      }
    } catch (err: unknown) {
      const msg =
        (err as { errors?: { message?: string }[] })?.errors?.[0]?.message ??
        "Invalid code. Please try again."
      toast.error(msg)
    } finally {
      setVerifyLoading(false)
    }
  }

  /* ── Resend code ────────────────────────────────────────────────────── */
  async function handleResend() {
    if (!isLoaded || resendSeconds > 0) return
    setResending(true)
    try {
      await signUp.prepareEmailAddressVerification({ strategy: "email_code" })
      setResendSeconds(60)
      toast.success("Code resent! Check your inbox.")
    } catch {
      toast.error("Could not resend. Please try again.")
    } finally {
      setResending(false)
    }
  }

  /* ── OTP box input handling ──────────────────────────────────────────── */
  const handleOtpChange = useCallback(
    (index: number, value: string) => {
      const digit = value.replace(/\D/g, "").slice(-1)
      setOtp((prev) => {
        const next = [...prev]
        next[index] = digit
        return next
      })
      if (digit && index < 5) {
        otpRefs.current[index + 1]?.focus()
      }
    },
    []
  )

  const handleOtpKeyDown = useCallback(
    (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Backspace") {
        if (otp[index]) {
          setOtp((prev) => { const n = [...prev]; n[index] = ""; return n })
        } else if (index > 0) {
          otpRefs.current[index - 1]?.focus()
          setOtp((prev) => { const n = [...prev]; n[index - 1] = ""; return n })
        }
      } else if (e.key === "ArrowLeft" && index > 0) {
        otpRefs.current[index - 1]?.focus()
      } else if (e.key === "ArrowRight" && index < 5) {
        otpRefs.current[index + 1]?.focus()
      }
    },
    [otp]
  )

  /* Paste handler */
  const handleOtpPaste = useCallback((e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault()
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6)
    if (!pasted) return
    setOtp((prev) => {
      const next = [...prev]
      pasted.split("").forEach((ch, i) => { next[i] = ch })
      return next
    })
    const lastFilled = Math.min(pasted.length, 5)
    otpRefs.current[lastFilled]?.focus()
  }, [])

  return (
    <motion.div initial="hidden" animate="visible" className="w-full">
      <AnimatePresence mode="wait">
        {/* ── Step 1: Registration form ─────────────────────────────── */}
        {step === "form" && (
          <motion.div
            key="form"
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.35 }}
          >
            <div className="glass rounded-2xl p-8 w-full">
              {/* Header */}
              <motion.div variants={fadeUp} custom={0} className="mb-6">
                <h1
                  className="text-2xl font-bold text-foreground tracking-tight"
                  style={{ fontFamily: "var(--font-sora), system-ui, sans-serif" }}
                >
                  Create your account
                </h1>
                <p className="text-sm text-muted-foreground mt-1">
                  Start building with voice AI today.{" "}
                  <span className="text-primary font-medium">Free forever.</span>
                </p>
              </motion.div>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                {/* Name */}
                <motion.div variants={fadeUp} custom={1}>
                  <Input
                    label="Full Name"
                    type="text"
                    placeholder="Jane Smith"
                    autoComplete="name"
                    leftIcon={<User size={15} />}
                    error={errors.name?.message}
                    {...register("name")}
                  />
                </motion.div>

                {/* Email */}
                <motion.div variants={fadeUp} custom={2}>
                  <Input
                    label="Email"
                    type="email"
                    placeholder="you@example.com"
                    autoComplete="email"
                    leftIcon={<Mail size={15} />}
                    error={errors.email?.message}
                    {...register("email")}
                    onBlur={(e) => { register("email").onBlur(e); setEmailBlurred(true) }}
                  />
                  {emailSuggestion && (
                    <div className="mt-1.5 flex items-center gap-2 px-3 py-2 rounded-lg bg-amber-500/10 border border-amber-500/25 text-xs">
                      <span className="text-amber-400/80">Did you mean</span>
                      <button
                        type="button"
                        className="text-amber-300 font-medium underline underline-offset-2 hover:text-amber-200"
                        onClick={() => {
                          setValue("email", emailSuggestion, { shouldValidate: true })
                          setEmailSuggestion(null)
                        }}
                      >
                        {emailSuggestion}
                      </button>
                      <button
                        type="button"
                        className="ml-auto text-amber-500/60 hover:text-amber-400"
                        onClick={() => setEmailSuggestion(null)}
                      >
                        &#x2715;
                      </button>
                    </div>
                  )}
                </motion.div>

                {/* Password + strength */}
                <motion.div variants={fadeUp} custom={3}>
                  <div className="relative">
                    <Input
                      label="Password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Min. 8 characters"
                      autoComplete="new-password"
                      leftIcon={<Lock size={15} />}
                      error={errors.password?.message}
                      {...register("password")}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-3 top-[34px] text-muted-foreground hover:text-foreground transition-colors"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>

                  {/* Strength bar */}
                  {watchedPassword && (
                    <div className="mt-2">
                      <div className="flex gap-1">
                        {[1, 2, 3, 4].map((lvl) => (
                          <div
                            key={lvl}
                            className="h-1 flex-1 rounded-full transition-all duration-300"
                            style={{
                              background:
                                lvl <= strength.score
                                  ? strength.color
                                  : "var(--border)",
                            }}
                          />
                        ))}
                      </div>
                      <p className="text-xs mt-1" style={{ color: strength.color || "var(--muted-foreground)" }}>
                        {strength.label || "Enter a password"}
                      </p>
                    </div>
                  )}
                </motion.div>

                {/* Terms checkbox */}
                <motion.div variants={fadeUp} custom={4}>
                  <label className="flex items-start gap-2.5 cursor-pointer group">
                    <input
                      type="checkbox"
                      className={cn(
                        "mt-0.5 h-4 w-4 rounded border border-border bg-input accent-primary cursor-pointer",
                        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                      )}
                      {...register("terms")}
                    />
                    <span className="text-xs text-muted-foreground leading-relaxed">
                      I agree to the{" "}
                      <Link href="/terms" className="text-primary hover:underline underline-offset-3">
                        Terms of Service
                      </Link>{" "}
                      and{" "}
                      <Link href="/privacy" className="text-primary hover:underline underline-offset-3">
                        Privacy Policy
                      </Link>
                    </span>
                  </label>
                  {errors.terms && (
                    <p className="text-xs text-destructive mt-1">{errors.terms.message}</p>
                  )}
                </motion.div>

                {/* Submit */}
                <motion.div variants={fadeUp} custom={5}>
                  <Button
                    type="submit"
                    size="lg"
                    loading={loading}
                    className="w-full glow-primary-sm mt-1"
                  >
                    {loading ? "Creating account…" : "Create Account"}
                  </Button>
                </motion.div>
              </form>

              {/* Sign in link */}
              <motion.p variants={fadeUp} custom={6} className="text-center text-sm text-muted-foreground mt-6">
                Already have an account?{" "}
                <Link href="/login" className="text-primary font-medium hover:underline underline-offset-4">
                  Sign in
                </Link>
              </motion.p>
            </div>
          </motion.div>
        )}

        {/* ── Step 2: OTP verification ──────────────────────────────── */}
        {step === "verify" && (
          <motion.div
            key="verify"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            transition={{ duration: 0.35 }}
          >
            <div className="glass rounded-2xl p-8 w-full text-center">
              {/* Icon */}
              <motion.div
                initial={{ scale: 0.7, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.4, type: "spring", bounce: 0.35 }}
                className="flex justify-center mb-5"
              >
                <div
                  className="w-16 h-16 rounded-full flex items-center justify-center"
                  style={{ background: "rgba(139,92,246,0.12)" }}
                >
                  <Mail size={30} className="text-primary" />
                </div>
              </motion.div>

              <motion.h2
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="text-xl font-bold text-foreground mb-1.5"
                style={{ fontFamily: "var(--font-sora), system-ui, sans-serif" }}
              >
                Check your email
              </motion.h2>
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.15 }}
                className="text-sm text-muted-foreground mb-7"
              >
                We sent a 6-digit code to{" "}
                <span className="text-foreground font-medium">{registeredEmail}</span>
              </motion.p>

              {/* OTP boxes */}
              <motion.div
                className="flex justify-center gap-2.5 mb-6"
                initial="hidden"
                animate="visible"
              >
                {otp.map((digit, i) => (
                  <motion.input
                    key={i}
                    ref={(el) => { otpRefs.current[i] = el }}
                    custom={i}
                    variants={{
                      hidden: { opacity: 0, y: 12, scale: 0.88 },
                      visible: {
                        opacity: 1,
                        y: 0,
                        scale: 1,
                        transition: { delay: i * 0.06, duration: 0.3, type: "spring", bounce: 0.3 },
                      },
                    }}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleOtpChange(i, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(i, e)}
                    onPaste={i === 0 ? handleOtpPaste : undefined}
                    className={cn(
                      "w-11 h-13 text-center text-lg font-semibold rounded-xl border bg-input text-foreground",
                      "transition-all duration-200 outline-none",
                      "focus:border-primary/60 focus:ring-2 focus:ring-primary/25 focus:bg-background",
                      digit ? "border-primary/50" : "border-border"
                    )}
                    style={{ height: "52px" }}
                  />
                ))}
              </motion.div>

              {/* Verify button */}
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.45 }}
              >
                <Button
                  type="button"
                  size="lg"
                  loading={verifyLoading}
                  className="w-full glow-primary-sm"
                  onClick={handleVerify}
                  disabled={otp.join("").length < 6}
                >
                  {verifyLoading ? "Verifying…" : "Verify & Continue"}
                </Button>
              </motion.div>

              {/* Resend */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.55 }}
                className="flex items-center justify-center gap-1.5 mt-5"
              >
                <span className="text-sm text-muted-foreground">
                  Didn&apos;t receive it?
                </span>
                {resendSeconds > 0 ? (
                  <span className="text-sm text-muted-foreground">
                    Resend in{" "}
                    <span className="text-foreground font-medium tabular-nums">
                      {resendSeconds}s
                    </span>
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={handleResend}
                    disabled={resending}
                    className="text-sm text-primary hover:underline underline-offset-4 flex items-center gap-1 disabled:opacity-50"
                  >
                    {resending && <RefreshCw size={12} className="animate-spin" />}
                    Resend code
                  </button>
                )}
              </motion.div>

              {/* Go back */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6 }}
                className="mt-3"
              >
                <button
                  type="button"
                  onClick={() => { setStep("form"); setOtp(["", "", "", "", "", ""]) }}
                  className="text-xs text-muted-foreground hover:text-foreground transition-colors"
                >
                  Wrong email? Go back
                </button>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
