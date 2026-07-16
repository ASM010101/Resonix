"use client";
import Link from "next/link";
import { Mail } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function VerifyEmailPage() {
  return (
    <div className="w-full max-w-md">
      <div className="glass rounded-2xl p-8 text-center">
        <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-6">
          <Mail className="h-7 w-7 text-primary" />
        </div>
        <h1 className="font-display font-bold text-2xl mb-2">Verify your email</h1>
        <p className="text-muted-foreground text-sm mb-6">
          We sent a verification link to your email address. Click the link in
          your inbox to activate your account.
        </p>
        <Link href="/login">
          <Button variant="outline" className="w-full">Back to Sign In</Button>
        </Link>
      </div>
    </div>
  );
}
