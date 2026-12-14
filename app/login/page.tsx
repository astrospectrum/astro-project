/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { motion, AnimatePresence } from "framer-motion";
import { signIn, useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import ScrollRail from "@/components/ScrollRail";
import Image from "next/image";
import { useEffect, useState } from "react";
import { Chrome, Mail, ShieldCheck, ArrowLeft, Loader2, Sparkles } from "lucide-react";
import { Turnstile } from "@marsidev/react-turnstile";
import TelegramLogin from "@/components/TelegramLogin";
import WorldButton from "@/components/WorldButton";

export default function LoginPage() {
  const router = useRouter();
  const { status } = useSession();
  
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");
  const [step, setStep] = useState<1 | 2>(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");


  useEffect(() => {
    if (status === "authenticated") router.replace("/");
  }, [router, status]);


  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!turnstileToken) {
      setError("Please complete the verification check.");
      return;
    }
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          email: email.toLowerCase().trim(),
          turnstileToken 
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to send code.");
      setStep(2);
    } catch (err: any) {
      setError(err.message || "An error occurred.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const res = await signIn("otp", {
      email: email.toLowerCase().trim(),
      code: otp.trim(), 
      redirect: false,
    });

    if (res?.error) {
      setError("Invalid or expired code.");
      setLoading(false);
    } else {
      router.push("/");
      router.refresh();
    }
  };

  return (
    <div className="login-layout">
      <ScrollRail />
      <div className="login-photo">
        <Image src="/photos/p23.jpg" fill loading="eager" sizes="(max-width: 790px) 100vw, 50vw" alt="Dusk over a dark ridge" />
        <p>Last Light</p>
      </div>
      <div className="login-form reveal">
        <div>
          <header className="mb-5">
            <p className="eyebrow">Astrospectrum</p>
            <h1 className="display-title">{step === 1 ? "Sign in" : "Verify email"}</h1>
          </header>

          {/* Error Banner */}
          <AnimatePresence>
            {error && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="mb-6 rounded-lg bg-(--accent)/10 border border-(--accent)/20 p-4 text-center text-xs text-(--accent) tracking-wider font-medium"
              >
                {error}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Form Step Handling */}
          <AnimatePresence initial={false} mode="wait">
            {step === 1 ? (
              <motion.form 
                key="email-step" 
                initial={{ opacity: 0, x: -15 }} 
                animate={{ opacity: 1, x: 0 }} 
                exit={{ opacity: 0, x: 15 }} 
                transition={{ duration: 0.3 }}
                onSubmit={handleRequestOtp} 
                className="space-y-4"
              >
                <div className="relative group">
                  <Mail size={20} className="absolute left-5 top-1/2 -translate-y-1/2 text-(--text-muted) transition-colors group-focus-within:text-(--accent)" />
                  <input 
                    type="email" 
                    aria-label="Email address" placeholder="Email address"
                    value={email} 
                    onChange={(e) => setEmail(e.target.value)} 
                    required 
                    className="w-full rounded-lg border border-(--border) bg-(--surface-2)/40 py-4.5 pl-16 pr-6 text-sm font-medium text-(--text) placeholder:text-(--text-muted) focus:outline-none focus:border-(--accent) focus:ring-2 focus:ring-(--accent)/20 transition-all shadow-sm"
                  />
                </div>
                
                <div className="flex justify-center py-2">
                  {process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ? <Turnstile
                    siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY!}
                    onSuccess={(token) => setTurnstileToken(token)}
                  /> : <p className="text-sm">Email verification is unavailable.</p>}
                </div>

                <WorldButton 
                  type="submit" 
                  disabled={loading || !turnstileToken} 
                  className="w-full bg-(--accent) text-(--bg) py-4.5 text-xs font-black uppercase tracking-[0.2em] disabled:opacity-60 hover:brightness-105 active:scale-[0.99] transition-all rounded-lg"
                >
                  {loading ? <Loader2 size={18} className="animate-spin mx-auto" /> : "Continue with Email"}
                </WorldButton>
              </motion.form>
            ) : (
              <motion.form 
                key="otp-step" 
                initial={{ opacity: 0, x: 15 }} 
                animate={{ opacity: 1, x: 0 }} 
                exit={{ opacity: 0, x: -15 }} 
                transition={{ duration: 0.3 }}
                onSubmit={handleVerifyOtp} 
                className="space-y-4"
              >
                <div className="text-center space-y-1">
                  <p className="text-xs text-(--text-muted)">
                    We sent a verification code to
                  </p>
                  <p className="text-sm font-bold text-(--text)">
                    {email.toLowerCase()}
                  </p>
                </div>

                <div className="relative group">
                  <ShieldCheck size={20} className="absolute left-5 top-1/2 -translate-y-1/2 text-(--text-muted) transition-colors group-focus-within:text-(--accent)" />
                  <input 
                    type="text" 
                    aria-label="Verification code" placeholder="Enter 6-digit code"
                    value={otp} 
                    onChange={(e) => setOtp(e.target.value)} 
                    maxLength={6} 
                    required 
                    className="w-full rounded-lg border border-(--border) bg-(--surface-2)/40 py-4.5 pl-16 pr-6 text-center font-mono font-bold tracking-[0.3em] text-(--text) text-lg focus:outline-none focus:border-(--accent) focus:ring-2 focus:ring-(--accent)/20 transition-all shadow-sm"
                  />
                </div>

                <WorldButton 
                  type="submit" 
                  disabled={loading} 
                  className="w-full bg-(--accent) text-(--bg) py-4.5 text-xs font-black uppercase tracking-[0.2em] disabled:opacity-60 hover:brightness-105 active:scale-[0.99] transition-all rounded-lg"
                >
                  {loading ? <Loader2 size={18} className="animate-spin mx-auto" /> : "Verify Code"}
                </WorldButton>

                <button 
                  type="button" 
                  onClick={() => setStep(1)} 
                  className="mx-auto flex items-center justify-center gap-2 pt-2 text-xs text-(--text-muted) hover:text-(--text) transition-colors"
                >
                  <ArrowLeft size={14} /> Use a different email
                </button>
              </motion.form>
            )}
          </AnimatePresence>

          <div className="my-5 flex items-center gap-4">
            <div className="h-px w-full bg-(--border)" />
            <span className="text-xs text-(--text-muted) font-medium uppercase tracking-wider">or</span>
            <div className="h-px w-full bg-(--border)" />
          </div>

          {/* Social Login Options */}
          <div className="space-y-4">
            <div className="w-full [&_iframe]:w-full [&_iframe]:min-h-[52px] [&_button]:w-full [&_button]:py-4 [&_button]:rounded-lg">
              <TelegramLogin />
            </div>

            <WorldButton 
              type="button" 
              onClick={() => signIn("google", { callbackUrl: "/" })} 
              className="flex w-full items-center justify-center gap-3 bg-(--surface-2)/50 border border-(--border) text-(--text) hover:bg-(--surface-2) transition-all py-4 text-xs uppercase tracking-wider font-bold rounded-lg shadow-sm"
            >
              <Chrome size={18} /> Continue with Google
            </WorldButton>
          </div>
        </div>
      </div>
    </div>
  );
}