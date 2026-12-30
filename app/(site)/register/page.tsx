"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/hooks/use-toast";
import { Loader2, Eye, EyeOff } from "lucide-react";

export default function Register() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "", confirmPassword: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const field = (key: keyof typeof form) => ({
    value: form[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [key]: e.target.value }),
  });

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) {
      toast({ title: "Error", description: "Passwords do not match", variant: "destructive" });
      return;
    }
    if (form.password.length < 6) {
      toast({ title: "Error", description: "Password must be at least 6 characters", variant: "destructive" });
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: form.name, email: form.email, password: form.password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Registration failed");
      toast({ title: "Account created!", description: "Please sign in." });
      router.push("/login?registered=true");
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-md">

        {/* Logo */}
        <div className="text-center mb-8">
          <Link href="/">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-[#1a1512] rounded-full mx-auto mb-6 shadow-lg">
              <Image src="/brand/logo.png" alt="" width={56} height={51} priority className="h-12 w-auto" />
            </div>
          </Link>
          <h1 className="font-display text-3xl text-foreground mb-2">Create account</h1>
          <p className="text-sm font-light text-muted-foreground">Create an account to track your quote requests</p>
        </div>

        {/* Card */}
        <div className="bg-white border border-border p-8">
          <form onSubmit={onSubmit} className="space-y-5">
            <div>
              <Label className="text-[10px] font-medium uppercase tracking-[0.15em] text-muted-foreground mb-2 block">Full Name</Label>
              <Input required {...field("name")} placeholder="Jane Doe"
                className="border-border rounded-none focus:border-secondary text-sm font-light" disabled={loading} />
            </div>
            <div>
              <Label className="text-[10px] font-medium uppercase tracking-[0.15em] text-muted-foreground mb-2 block">Email Address</Label>
              <Input required type="email" {...field("email")} placeholder="jane@email.com"
                className="border-border rounded-none focus:border-secondary text-sm font-light" disabled={loading} />
            </div>
            <div>
              <Label className="text-[10px] font-medium uppercase tracking-[0.15em] text-muted-foreground mb-2 block">Password</Label>
              <div className="relative">
                <Input
                  required
                  type={showPassword ? "text" : "password"}
                  {...field("password")}
                  placeholder="Enter password"
                  minLength={6}
                  className="border-border rounded-none focus:border-secondary text-sm pr-10"
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-primary hover:text-primary transition-colors"
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <p className="text-[10px] font-light text-primary mt-1.5">At least 6 characters</p>
            </div>
            <div>
              <Label className="text-[10px] font-medium uppercase tracking-[0.15em] text-muted-foreground mb-2 block">Confirm Password</Label>
              <div className="relative">
                <Input
                  required
                  type={showConfirm ? "text" : "password"}
                  {...field("confirmPassword")}
                  placeholder="Repeat password"
                  className="border-border rounded-none focus:border-secondary text-sm pr-10"
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-primary hover:text-primary transition-colors"
                  tabIndex={-1}
                >
                  {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <button type="submit" disabled={loading}
              className="w-full h-12 bg-secondary text-primary-foreground text-[11px] font-medium uppercase tracking-[0.2em] hover:bg-[#1a1512] disabled:opacity-60 transition-colors flex items-center justify-center gap-2">
              {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Creating account...</> : "Create Account"}
            </button>
          </form>
          <div className="mt-6 pt-6 border-t border-border text-center text-sm font-light text-muted-foreground">
            Already have an account?{" "}
            <Link href="/login" className="text-primary hover:text-primary font-medium transition-colors">
              Sign in
            </Link>
          </div>
        </div>

        <p className="text-center text-xs font-light text-primary mt-6">
          <Link href="/" className="hover:text-primary transition-colors">← Back to Sohail Chemical & Scientific Stores</Link>
        </p>
      </div>
    </div>
  );
}


