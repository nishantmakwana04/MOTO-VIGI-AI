"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Zap, ArrowLeft, Lock, Mail, EyeOff, Eye, CheckCircle, XCircle } from "lucide-react";
import { signInWithEmail } from "@/lib/firebase";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Validation: min 8 chars, at least one letter and one number
  const hasMinLength = password.length >= 8;
  const hasLetter = /[a-zA-Z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const isPasswordValid = hasMinLength && hasLetter && hasNumber;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isPasswordValid) {
      setError("Password must be at least 8 characters and contain both letters and numbers.");
      return;
    }
    setError("");
    setLoading(true);

    const result = await signInWithEmail(email, password);
    if (result.success) {
      window.location.href = "/dashboard";
    } else {
      setError(result.error || "Authentication failed. Please check your credentials.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-transparent text-foreground flex flex-col items-center justify-center p-4 relative overflow-hidden transition-colors duration-500">
      {/* Background soft glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-foreground/5 rounded-full blur-[100px] pointer-events-none"></div>

      <div className="w-full max-w-md z-10">
        <Link href="/" className="inline-flex items-center gap-2 text-foreground/50 hover:text-foreground transition-colors mb-8 font-medium text-sm">
          <ArrowLeft className="w-4 h-4" />
          Back to Hub
        </Link>

        <div className="glass-panel p-10 rounded-[32px]">
          <div className="flex flex-col items-center mb-10 text-center">
            <div className="w-12 h-12 rounded-full bg-foreground/5 border border-panel-border flex items-center justify-center mb-6">
              <Zap className="w-6 h-6 text-foreground" />
            </div>
            <h1 className="text-2xl font-light tracking-wide">System Access</h1>
            <p className="text-foreground/50 mt-2 text-sm font-medium">Authenticate to view telematics</p>
          </div>

          <form className="space-y-6" onSubmit={handleSubmit} suppressHydrationWarning>
            {/* Email */}
            <div>
              <label className="block text-xs text-foreground/70 uppercase tracking-widest mb-2 font-medium">Operator ID / Email</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-foreground/40" />
                </div>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); setError(""); }}
                  className="w-full bg-foreground/5 border border-foreground/20 rounded-2xl pl-12 pr-4 py-4 text-foreground placeholder-foreground/30 focus:outline-none focus:border-foreground focus:ring-1 focus:ring-foreground transition-all"
                  placeholder="driver@fleet.com"
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs text-foreground/70 uppercase tracking-widest mb-2 font-medium">Passcode</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-foreground/40" />
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setError(""); }}
                  className={`w-full bg-foreground/5 border rounded-2xl pl-12 pr-12 py-4 text-foreground placeholder-foreground/30 focus:outline-none focus:ring-1 transition-all ${
                    password.length > 0 && !isPasswordValid
                      ? "border-brand-danger focus:border-brand-danger focus:ring-brand-danger"
                      : password.length > 0 && isPasswordValid
                      ? "border-brand-safe focus:border-brand-safe focus:ring-brand-safe"
                      : "border-foreground/20 focus:border-foreground focus:ring-foreground"
                  }`}
                  placeholder="••••••••"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-4 flex items-center text-foreground/40 hover:text-foreground transition-colors"
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>

              {/* Password strength indicators */}
              {password.length > 0 && (
                <div className="mt-3 space-y-1.5">
                  <PasswordRule met={hasMinLength} label="At least 8 characters" />
                  <PasswordRule met={hasLetter} label="Contains a letter" />
                  <PasswordRule met={hasNumber} label="Contains a number" />
                </div>
              )}

              {/* Forgot password - below password bar */}
              <div className="mt-3 text-right">
                <Link href="/forgot-password" className="text-xs text-foreground/50 hover:text-foreground transition-colors font-medium">
                  Forgot Passcode?
                </Link>
              </div>
            </div>

            {error && (
              <p className="text-brand-danger text-xs font-medium text-center">{error}</p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-foreground text-background font-medium rounded-full py-4 hover:opacity-90 transition-opacity tracking-wide disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "Authenticating..." : "Authenticate"}
            </button>
          </form>

          <div className="mt-8 text-center text-sm text-foreground/50 font-medium">
            Unregistered Operator?{" "}
            <Link href="/signup" className="text-foreground hover:underline">
              Request Access
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

function PasswordRule({ met, label }: { met: boolean; label: string }) {
  return (
    <div className={`flex items-center gap-2 text-xs font-medium transition-colors ${met ? "text-brand-safe" : "text-foreground/40"}`}>
      {met ? <CheckCircle className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
      {label}
    </div>
  );
}
