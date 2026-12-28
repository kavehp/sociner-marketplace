"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Palette, Trophy, Sparkles } from "lucide-react";

type UserAccountType = "DESIGNER" | "CLIENT" | "CURATOR";

export default function AuthPage() {
  const router = useRouter();
  const [selectedRole, setSelectedRole] = useState<UserAccountType>("DESIGNER");
  const [rememberMe, setRememberMe] = useState(true);
  const [checkingSession, setCheckingSession] = useState(true);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("sociner_preferred_role") as UserAccountType | null;
      if (saved === "DESIGNER" || saved === "CLIENT" || saved === "CURATOR") {
        setSelectedRole(saved);
      }
    } catch {
      // ignore storage errors
    }

    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((data) => {
        if (data?.authenticated) {
          router.replace("/dashboard");
        } else {
          setCheckingSession(false);
        }
      })
      .catch(() => setCheckingSession(false));
  }, [router]);

  const handleRoleChange = (role: UserAccountType) => {
    setSelectedRole(role);
    try {
      localStorage.setItem("sociner_preferred_role", role);
    } catch {
      // ignore
    }
  };

  const handleGoogleLogin = () => {
    const maxAge = rememberMe ? 30 * 24 * 60 * 60 : 86400;
    document.cookie = `sociner_selected_role=${selectedRole}; path=/; max-age=${maxAge}; SameSite=Lax`;
    window.location.href = "/api/auth/google";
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

  if (checkingSession) {
    return (
      <main className="min-h-screen flex items-center justify-center px-4 text-sm opacity-75">
        Checking saved session...
      </main>
    );
  }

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
                onClick={() => handleRoleChange(r.id)}
                className="border p-3 text-left transition"
                style={{
                  borderColor: active ? "var(--primary)" : "var(--border)",
                  backgroundColor: active
                    ? "color-mix(in srgb, var(--primary) 15%, transparent)"
                    : "transparent",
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

        <label className="flex items-center gap-2.5 text-xs opacity-85 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={rememberMe}
            onChange={(e) => setRememberMe(e.target.checked)}
            className="h-4 w-4 rounded"
          />
          Keep me signed in on this browser (30 days)
        </label>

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
