"use client";

import { useState } from "react";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";

export default function AuthPage() {
  const [status, setStatus] = useState<string | null>(null);

  const handleGoogleLogin = () => {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    if (supabaseUrl) {
      const redirectTo = encodeURIComponent(`${window.location.origin}/admin`);
      window.location.href = `${supabaseUrl}/auth/v1/authorize?provider=google&redirect_to=${redirectTo}`;
    } else {
      setStatus(
        "Supabase Auth is in preview mode. Set NEXT_PUBLIC_SUPABASE_URL & enable Google Provider in Supabase for kaveh.pajouhan@gmail.com."
      );
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center px-6">
      <div
        className="w-full max-w-md border p-8 space-y-5 text-center"
        style={{
          backgroundColor: "var(--card)",
          borderColor: "var(--border)",
          borderRadius: "var(--radius)",
        }}
      >
        <ShieldCheck className="mx-auto h-10 w-10" style={{ color: "var(--accent)" }} />
        <h1 className="text-2xl font-bold">Super Admin &amp; Creator Sign In</h1>
        <p className="text-sm opacity-75">
          Sign in with your authorized Google account to access God-Mode controls.
        </p>

        {status && (
          <div className="rounded border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-200">
            {status}
          </div>
        )}

        <button
          type="button"
          onClick={handleGoogleLogin}
          className="w-full px-5 py-2.5 text-sm font-semibold transition hover:opacity-90"
          style={{
            backgroundColor: "var(--primary)",
            color: "var(--primary-foreground)",
            borderRadius: "var(--radius)",
          }}
        >
          Sign in with Google
        </button>

        <div className="pt-2">
          <Link href="/" className="text-xs opacity-70 hover:underline">
            ← Back to Sociner Home
          </Link>
        </div>
      </div>
    </main>
  );
}
