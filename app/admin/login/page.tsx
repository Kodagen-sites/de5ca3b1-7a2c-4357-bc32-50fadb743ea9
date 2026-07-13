"use client";

// ============================================================
// Admin login — omni design (split layout: form left, gradient brand
// panel right) wired to the REAL Supabase server actions. The auth
// flow (useActionState + signInWithPassword / sendPasswordReset) is
// unchanged from the tenant-admin baseline — only the look moved.
// ============================================================

import { useActionState, useState } from "react";
import { Eye, EyeOff, Loader2, AlertCircle, CheckCircle, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { mockHotelConfig } from "@/data/mock-hotel";
import {
  signInWithPassword,
  sendPasswordReset,
  type ActionResult,
} from "./actions";

type Mode = "password" | "forgot";

export default function AdminLoginPage() {
  const config = mockHotelConfig;
  const [mode, setMode] = useState<Mode>("password");
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");

  const [pwState, pwAction, pwPending] = useActionState<ActionResult | null, FormData>(
    signInWithPassword,
    null,
  );
  const [resetState, resetAction, resetPending] = useActionState<ActionResult | null, FormData>(
    sendPasswordReset,
    null,
  );

  const current =
    mode === "password" ? { state: pwState, pending: pwPending }
                        : { state: resetState, pending: resetPending };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-background text-foreground">
      {/* Left: form */}
      <div className="flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-sm">
          <div className="flex items-center gap-2 mb-8">
            <div className="h-8 w-8 rounded-md bg-gradient-brand grid place-items-center text-sm font-semibold text-white">
              {config.businessName.charAt(0)}
            </div>
            <span className="font-semibold text-lg">{config.businessName}</span>
          </div>

          <h1 className="text-2xl font-semibold tracking-tight mb-1">
            {mode === "password" ? "Sign in to your workspace" : "Reset your password"}
          </h1>
          <p className="text-sm text-muted-foreground mb-8">
            {mode === "password"
              ? "Manage your website, customers and content from one place."
              : "Enter your email and we’ll send you a reset link."}
          </p>

          {/* Status messages */}
          {current.state && !current.state.ok && (
            <div className="flex items-start gap-2 p-3 mb-4 rounded-lg border border-destructive/30 bg-destructive/10 text-sm text-destructive">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{current.state.error}</span>
            </div>
          )}
          {current.state && current.state.ok && current.state.message && (
            <div className="flex items-start gap-2 p-3 mb-4 rounded-lg border border-success/30 bg-success/10 text-sm text-success">
              <CheckCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{current.state.message}</span>
            </div>
          )}

          {mode === "password" ? (
            <form action={pwAction} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  placeholder="admin@yourbusiness.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password">Password</Label>
                  <button
                    type="button"
                    onClick={() => setMode("forgot")}
                    className="text-xs text-muted-foreground hover:text-foreground transition-colors"
                  >
                    Forgot?
                  </button>
                </div>
                <div className="relative">
                  <Input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    required
                    placeholder="Enter your password"
                    className="pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
              <Button
                type="submit"
                disabled={pwPending}
                className="w-full bg-gradient-brand text-white shadow-glow hover:opacity-95"
              >
                {pwPending && <Loader2 className="h-4 w-4 animate-spin" />}
                Sign in
                {!pwPending && <ArrowRight className="h-4 w-4" />}
              </Button>
            </form>
          ) : (
            <form action={resetAction} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="reset-email">Email</Label>
                <Input
                  id="reset-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  placeholder="admin@yourbusiness.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <Button
                type="submit"
                disabled={resetPending}
                className="w-full bg-gradient-brand text-white shadow-glow hover:opacity-95"
              >
                {resetPending && <Loader2 className="h-4 w-4 animate-spin" />}
                Send Reset Link
              </Button>
              <button
                type="button"
                onClick={() => setMode("password")}
                className="w-full text-center text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                Back to login
              </button>
            </form>
          )}

          <p className="text-[11px] text-muted-foreground/70 text-center mt-8">
            &copy; {new Date().getFullYear()} {config.businessName}. All rights reserved.
          </p>
        </div>
      </div>

      {/* Right: brand panel */}
      <div className="hidden lg:flex relative items-center justify-center bg-gradient-brand text-white overflow-hidden">
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              "radial-gradient(circle at 20% 20%, white 1px, transparent 1px), radial-gradient(circle at 80% 60%, white 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />
        <div className="relative max-w-md p-10">
          <div className="text-xs uppercase tracking-widest opacity-80 mb-4">Admin Panel</div>
          <h2 className="text-3xl font-semibold tracking-tight text-balance leading-tight">
            {config.businessName}
          </h2>
          <p className="mt-4 text-white/80 text-balance">
            {config.tagline}
          </p>
          <div className="grid grid-cols-3 gap-3 mt-10">
            {["Dashboard", "Customers", "Content", "Media", "Reports", "Team"].map((t) => (
              <div
                key={t}
                className="rounded-lg bg-white/10 backdrop-blur px-3 py-2 text-xs text-center border border-white/10"
              >
                {t}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
