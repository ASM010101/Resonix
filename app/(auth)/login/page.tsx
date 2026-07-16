"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSignIn, useAuth, useClerk } from "@clerk/nextjs";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion } from "framer-motion";
import { Mail, Lock, Eye, EyeOff, Sparkles, ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { suggestEmailCorrection } from "@/lib/utils";

const loginSchema = z.object({
  email: z.string().email("Please enter a valid email"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});
type LoginForm = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const { isLoaded: authLoaded, isSignedIn } = useAuth();
  const { client, signOut } = useClerk();
  const { signIn, setActive, isLoaded } = useSignIn();

  const [showPassword, setShowPassword] = useState(false);
  const [magicLinkMode, setMagicLinkMode] = useState(false);
  const [magicEmail, setMagicEmail] = useState("");
  const [magicSent, setMagicSent] = useState(false);
  const [magicLoading, setMagicLoading] = useState(false);
  const [emailSuggestion, setEmailSuggestion] = useState<string | null>(null);
  const [emailBlurred, setEmailBlurred] = useState(false);
  const [forgotMode, setForgotMode] = useState(false);
  const [forgotStep, setForgotStep] = useState<"email" | "code">("email");
  const [forgotEmail, setForgotEmail] = useState("");
  const [resetCode, setResetCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [forgotLoading, setForgotLoading] = useState(false);

  // Redirect already-authenticated users straight to studio
  useEffect(() => {
    if (authLoaded && isSignedIn) {
      router.replace("/studio");
    }
  }, [authLoaded, isSignedIn, router]);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({ resolver: zodResolver(loginSchema) });

  const watchedEmail = watch("email", "");
  useEffect(() => {
    if (!emailBlurred) return;
    setEmailSuggestion(suggestEmailCorrection(watchedEmail ?? ""));
  }, [watchedEmail, emailBlurred]);

  const onSubmit = async (data: LoginForm) => {
    if (!isLoaded || !signIn) {
      // signIn is undefined when already authenticated — redirect
      router.replace("/studio");
      return;
    }
    try {
      const result = await signIn.create({
        identifier: data.email,
        password: data.password,
      });
      if (result.status === "complete") {
        await setActive({ session: result.createdSessionId });
        router.push("/studio");
      }
    } catch (err) {
      const e = err as { errors?: Array<{ code?: string; message: string }> };
      const code = e?.errors?.[0]?.code;

      if (code === "session_exists" || code === "identifier_already_signed_in") {
        try {
          const existing = client?.sessions?.[0];
          if (existing) {
            // Active session found — just activate it
            await setActive({ session: existing.id });
          } else {
            // Dangling server-side session (e.g. old browser state) —
            // sign out everything, then sign in fresh
            await signOut();
            const retry = await signIn.create({
              identifier: data.email,
              password: data.password,
            });
            if (retry.status === "complete") {
              await setActive({ session: retry.createdSessionId });
            }
          }
        } catch {
          // If all else fails, still try to navigate
        }
        router.push("/studio");
        return;
      }

      const msg = e?.errors?.[0]?.message;
      toast.error(msg || "Invalid email or password");
    }
  };

  const sendResetCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLoaded || !signIn || !forgotEmail) return;
    setForgotLoading(true);
    try {
      await signIn.create({ strategy: "reset_password_email_code", identifier: forgotEmail });
      setForgotStep("code");
    } catch (err) {
      const e = err as { errors?: Array<{ message: string }> };
      toast.error(e?.errors?.[0]?.message || "Failed to send reset code");
    } finally {
      setForgotLoading(false);
    }
  };

  const confirmReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLoaded || !signIn) return;
    setForgotLoading(true);
    try {
      const result = await signIn.attemptFirstFactor({ strategy: "reset_password_email_code", code: resetCode });
      if (result.status === "needs_new_password") {
        const reset = await signIn.resetPassword({ password: newPassword });
        if (reset.status === "complete") {
          await setActive({ session: reset.createdSessionId });
          router.push("/studio");
        }
      } else if (result.status === "complete") {
        await setActive({ session: result.createdSessionId });
        router.push("/studio");
      }
    } catch (err) {
      const e = err as { errors?: Array<{ message: string }> };
      toast.error(e?.errors?.[0]?.message || "Invalid code or password");
    } finally {
      setForgotLoading(false);
    }
  };

  const sendMagicLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLoaded || !signIn || !magicEmail) return;
    setMagicLoading(true);
    try {
      await signIn.create({
        strategy: "email_link",
        identifier: magicEmail,
        redirectUrl: `${window.location.origin}/studio`,
      });
      setMagicSent(true);
    } catch (err) {
      const e = err as { errors?: Array<{ message: string }> };
      toast.error(e?.errors?.[0]?.message || "Failed to send magic link");
    } finally {
      setMagicLoading(false);
    }
  };

  // Show nothing while Clerk checks auth — prevents flash of login form
  if (!authLoaded) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="w-full max-w-md"
    >
      <div className="glass rounded-2xl p-8">
        <div className="mb-8">
          <h1 className="font-display font-bold text-2xl mb-1">Welcome back</h1>
          <p className="text-muted-foreground text-sm">Sign in to your Resonix account</p>
        </div>

        {forgotMode ? (
          forgotStep === "email" ? (
            <>
              <button onClick={() => setForgotMode(false)} className="text-xs text-muted-foreground hover:text-foreground mb-6 block">
                Back to sign in
              </button>
              <div className="mb-6">
                <h2 className="font-semibold text-lg mb-1">Reset your password</h2>
                <p className="text-sm text-muted-foreground">Enter your email and we&apos;ll send a reset code.</p>
              </div>
              <form onSubmit={sendResetCode} className="space-y-4">
                <div className="space-y-1.5">
                  <Label>Email</Label>
                  <Input type="email" placeholder="you@example.com" leftIcon={<Mail className="h-4 w-4" />}
                    value={forgotEmail} onChange={(e) => setForgotEmail(e.target.value)} required />
                </div>
                <Button type="submit" className="w-full" size="lg" loading={forgotLoading}>
                  Send Reset Code
                </Button>
              </form>
            </>
          ) : (
            <>
              <div className="mb-6">
                <h2 className="font-semibold text-lg mb-1">Set new password</h2>
                <p className="text-sm text-muted-foreground">Enter the 6-digit code sent to <strong>{forgotEmail}</strong> and choose a new password.</p>
              </div>
              <form onSubmit={confirmReset} className="space-y-4">
                <div className="space-y-1.5">
                  <Label>Reset Code</Label>
                  <Input type="text" placeholder="123456" inputMode="numeric" maxLength={6}
                    value={resetCode} onChange={(e) => setResetCode(e.target.value.replace(/\D/g, ""))} required />
                </div>
                <div className="space-y-1.5">
                  <Label>New Password</Label>
                  <Input type="password" placeholder="New password (min 8 chars)" leftIcon={<Lock className="h-4 w-4" />}
                    value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required />
                </div>
                <Button type="submit" className="w-full" size="lg" loading={forgotLoading} disabled={resetCode.length < 6 || newPassword.length < 8}>
                  Reset Password
                </Button>
                <button type="button" className="w-full text-xs text-muted-foreground hover:text-foreground" onClick={() => setForgotStep("email")}>
                  Resend code
                </button>
              </form>
            </>
          )
        ) : !magicLinkMode ? (
          <>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  leftIcon={<Mail className="h-4 w-4" />}
                  error={errors.email?.message}
                  {...register("email")}
                  onBlur={(e) => {
                    register("email").onBlur(e);
                    setEmailBlurred(true);
                  }}
                />
                {emailSuggestion && (
                  <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-amber-500/10 border border-amber-500/25 text-xs">
                    <span className="text-amber-400/80">Did you mean</span>
                    <button
                      type="button"
                      className="text-amber-300 font-medium underline underline-offset-2 hover:text-amber-200"
                      onClick={() => {
                        setValue("email", emailSuggestion, { shouldValidate: true });
                        setEmailSuggestion(null);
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
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password">Password</Label>
                  <button type="button" className="text-xs text-primary hover:underline" onClick={() => { setForgotMode(true); setForgotStep("email"); }}>
                    Forgot password?
                  </button>
                </div>
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  leftIcon={<Lock className="h-4 w-4" />}
                  rightIcon={
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  }
                  error={errors.password?.message}
                  {...register("password")}
                />
              </div>

              <Button
                type="submit"
                className="w-full"
                size="lg"
                loading={isSubmitting}
                disabled={!isLoaded}
              >
                Sign In <ArrowRight className="h-4 w-4 ml-1" />
              </Button>
            </form>

            <div className="flex items-center gap-3 my-5">
              <div className="flex-1 h-px bg-border" />
              <span className="text-xs text-muted-foreground">or</span>
              <div className="flex-1 h-px bg-border" />
            </div>

            <Button variant="outline" className="w-full" onClick={() => setMagicLinkMode(true)}>
              <Sparkles className="h-4 w-4 mr-2" />Send Magic Link
            </Button>
          </>
        ) : !magicSent ? (
          <>
            <button
              onClick={() => setMagicLinkMode(false)}
              className="text-xs text-muted-foreground hover:text-foreground mb-6 block"
            >
              Back to password
            </button>
            <form onSubmit={sendMagicLink} className="space-y-4">
              <Label>Email</Label>
              <Input
                type="email"
                placeholder="you@example.com"
                leftIcon={<Mail className="h-4 w-4" />}
                value={magicEmail}
                onChange={(e) => { setMagicEmail(e.target.value); setEmailSuggestion(null); }}
                onBlur={(e) => setEmailSuggestion(suggestEmailCorrection(e.target.value))}
                required
              />
              {emailSuggestion && (
                <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-amber-500/10 border border-amber-500/25 text-xs">
                  <span className="text-amber-400/80">Did you mean</span>
                  <button
                    type="button"
                    className="text-amber-300 font-medium underline underline-offset-2 hover:text-amber-200"
                    onClick={() => { setMagicEmail(emailSuggestion); setEmailSuggestion(null); }}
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
              <Button type="submit" className="w-full" size="lg" loading={magicLoading}>
                <Sparkles className="h-4 w-4 mr-2" />Send Magic Link
              </Button>
            </form>
          </>
        ) : (
          <div className="text-center py-6">
            <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
              <Mail className="h-6 w-6 text-primary" />
            </div>
            <h3 className="font-display font-semibold text-lg mb-2">Check your email!</h3>
            <p className="text-muted-foreground text-sm mb-4">
              Magic link sent to <strong>{magicEmail}</strong>
            </p>
            <button
              onClick={() => { setMagicSent(false); setMagicEmail(""); }}
              className="text-xs text-primary hover:underline"
            >
              Use different email
            </button>
          </div>
        )}

        <p className="text-center text-sm text-muted-foreground mt-6">
          No account?{" "}
          <Link href="/signup" className="text-primary hover:underline font-medium">
            Sign up free
          </Link>
        </p>
      </div>
    </motion.div>
  );
}
