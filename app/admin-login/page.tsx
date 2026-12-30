"use client";

import { useState, Suspense } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Glassware } from "@/components/site/LabArtwork";
import { Eye, EyeOff, Loader2, Lock, Mail, AlertCircle, ArrowLeft } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/admin";
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(""); setLoading(true);
    try {
      const vRes = await fetch("/api/admin-login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      const vData = await vRes.json();
      if (!vRes.ok || !vData.success) { setError(vData.error || "Invalid credentials."); setLoading(false); return; }
      const res = await signIn("credentials", { ...form, redirect: false });
      if (res?.error) { setError("Authentication failed. Please try again."); setLoading(false); return; }
      const url = callbackUrl.startsWith("http") ? new URL(callbackUrl).pathname : callbackUrl;
      router.push(url); router.refresh();
    } catch { setError("Something went wrong."); setLoading(false); }
  };

  return (
    <div className="flex min-h-screen">

      {/* ── Left panel — navy brand ── */}
      <div className="relative hidden flex-col items-center justify-center overflow-hidden bg-gradient-hero p-16 lg:flex lg:w-[52%]">
        <div className="absolute inset-0 lab-grid-dark" aria-hidden="true" />
        <div className="navy-glow absolute inset-0" aria-hidden="true" />

        <div className="relative z-10 max-w-sm text-center">
          <span className="mx-auto mb-8 grid h-20 w-20 place-items-center rounded-xl bg-white">
            <Image src="/brand/logo.png" alt="" width={52} height={47} priority className="h-11 w-auto" />
          </span>

          <div className="mb-8 flex items-center justify-center gap-3">
            <span className="h-px flex-1 bg-white/25" />
            <span className="text-[10px] font-semibold uppercase tracking-[0.3em] text-secondary">
              Admin Console
            </span>
            <span className="h-px flex-1 bg-white/25" />
          </div>

          <p className="mb-10 text-sm leading-relaxed text-white/75">
            Manage the product catalogue, categories and quotation requests for
            Sohail Chemical &amp; Scientific Stores from a single secure dashboard.
          </p>

          <div className="mb-10 grid grid-cols-3 gap-3">
            {[
              { value: "1993", label: "Established" },
              { value: "30+", label: "Years" },
              { value: "14", label: "Categories" },
            ].map((s) => (
              <div
                key={s.label}
                className="rounded-lg border border-white/15 bg-white/[0.07] p-4"
              >
                <div className="font-display text-xl font-bold text-secondary">
                  {s.value}
                </div>
                <div className="mt-1 text-[9px] uppercase tracking-[0.18em] text-white/50">
                  {s.label}
                </div>
              </div>
            ))}
          </div>

          <Glassware className="mx-auto h-24 w-auto text-white/60" />
        </div>
      </div>

      {/* ── Right panel ── */}
      <div className="flex-1 flex items-center justify-center p-8 bg-background relative">
        <Link href="/" className="absolute top-6 left-6 inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.15em] text-muted-foreground hover:text-primary transition-colors">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to site
        </Link>

        <div className="w-full max-w-sm">
          {/* Mobile logo */}
          <div className="lg:hidden text-center mb-10">
            <span className="mx-auto mb-3 grid h-16 w-16 place-items-center rounded-xl border border-border bg-white shadow-card">
              <Image src="/brand/logo.png" alt="" width={42} height={38} priority className="h-9 w-auto" />
            </span>
            <p className="text-[9px] uppercase tracking-[0.3em] text-secondary">Admin Console</p>
          </div>

          <div className="mb-10">
            <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.24em] text-secondary">Admin Access</p>
            <h2 className="mb-2 font-display text-[34px] font-bold leading-tight text-primary">
              Sign In
            </h2>
            <p className="text-sm text-subtle">Enter your credentials to access the dashboard.</p>
          </div>

          <form onSubmit={onSubmit} className="space-y-5">
            {error && (
              <div role="alert" className="flex items-center gap-3 rounded-md border border-destructive/30 bg-destructive/[0.06] px-4 py-3 text-sm text-destructive">
                <AlertCircle className="w-4 h-4 shrink-0" />{error}
              </div>
            )}
            <div>
              <Label className="mb-2 block text-[12px] font-semibold text-primary">Email Address</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-secondary" />
                <Input type="email" required autoComplete="email" placeholder="Enter your email"
                  value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}
                  className="pl-10 text-sm" />
              </div>
            </div>
            <div>
              <Label className="mb-2 block text-[12px] font-semibold text-primary">Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-secondary" />
                <Input type={showPw ? "text" : "password"} required autoComplete="current-password" placeholder="••••••••"
                  value={form.password} onChange={e => setForm({ ...form, password: e.target.value })}
                  className="pl-10 pr-10 text-sm" />
                <button type="button" onClick={() => setShowPw(!showPw)} tabIndex={-1}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition">
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <button type="submit" disabled={loading}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-md bg-primary text-sm font-semibold text-white transition-colors hover:bg-secondary disabled:opacity-60">
              {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Signing in…</> : "Sign in to Admin"}
            </button>
          </form>

          <p className="mt-6 text-center text-[11px] text-faint">Unauthorised access is strictly prohibited.</p>
        </div>
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense fallback={<div className="fixed inset-0 z-[9999] grid place-items-center bg-background"><Loader2 className="h-6 w-6 animate-spin text-secondary" /></div>}>
      <LoginForm />
    </Suspense>
  );
}
