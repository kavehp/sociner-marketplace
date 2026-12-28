"use client";

import { useState } from "react";
import Link from "next/link";
import { Palette, Trophy, Sparkles } from "lucide-react";

type UserAccountType = "DESIGNER" | "CLIENT" | "CURATOR";

export default function AuthPage() {
  const [selectedRole, setSelectedRole] = useState<UserAccountType>("DESIGNER");
  const [status, setStatus] = useState<string | null>(null);

  const handleGoogleLogin = () => {
    document.cookie = `sociner_selected_role=${selectedRole}; path=/; max-age=86400; SameSite=Lax`;
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    if (supabaseUrl) {
      const redirectTo = encodeURIComponent(`${window.location.origin}/auth/callback`);
      window.location.href = `${supabaseUrl}/auth/v1/authorize?provider=google&redirect_to=${redirectTo}`;
    } else {
      setStatus("Supabase Auth is in preview mode. Set NEXT_PUBLIC_SUPABASE_URL.");
    }
  };

  const roles: Array<{
    id: UserAccountType;
    title: string;
    desc: string;
    icon: typeof Palette;
  }> = [
    {
      id: "DESIGNER",
      title: "Designer",
      desc: "Compete in crypto bounties, build portfolio & sell in Store.",
      icon: Palette,
    },
    {
      id: "CLIENT",
      title: "Contest Host",
      desc: "Launch design contests, fund escrow & pick winners.",
      icon: Trophy,
    },
    {
      id: "CURATOR",
      title: "Curator / Voter",
      desc: "Discover designs, vote in finalist polls & collect assets.",
      icon: Sparkles,
    },
  ];

  return (
    <main className="min-h-screen flex items-center justify-center px-4 py-12">
      <div
        className="w-full max-w-lg border p-8 space-y-6"
        style={{
          backgroundColor: "var(--card)",
          borderColor: "var(--border)",
          borderRadius: "var(--radius)",
        }}
      >
        <div className="text-center space-y-2">
          <h1 className="text-2xl font-bold">Sign In / Sign Up to Sociner</h1>
          <p className="text-sm opacity-75">
            Choose your primary role in the crypto design marketplace:
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          {roles.map((r) => {
            const active = selectedRole === r.id;
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => setSelectedRole(r.id)}
                className="border p-3 text-left transition"
                style={{
                  borderColor: active ? "var(--primary)" : "var(--border)",
                  backgroundColor: active ? "color-mix(in srgb, var(--primary) 15%, transparent)" : "transparent",
                  borderRadius: "var(--radius)",
                }}
              >
                <r.icon className="h-5 w-5 mb-2" style={{ color: "var(--accent)" }} />
                <div className="text-xs font-bold">{r.title}</div>
                <div className="mt-1 text-[11px] opacity-70 leading-snug">{r.desc}</div>
              </button>
            );
          })}
        </div>

        {status && (
          <div className="rounded border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-200">
            {status}
          </div>
        )}

        <button
          type="button"
          onClick={handleGoogleLogin}
          className="w-full px-5 py-3 text-sm font-semibold transition hover:opacity-90"
          style={{
            backgroundColor: "var(--primary)",
            color: "var(--primary-foreground)",
            borderRadius: "var(--radius)",
          }}
        >
          Continue with Google
        </button>

        <div className="text-center pt-2">
          <Link href="/" className="text-xs opacity-70 hover:underline">
            ← Back to Sociner Home
          </Link>
        </div>
      </div>
    </main>
  );
}
