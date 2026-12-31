"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Menu, X, LogOut, ShieldCheck, User } from "lucide-react";
import { SocinerLogo } from "@/components/brand/SocinerLogo";

const PUBLIC_NAV_LINKS = [
  { href: "/contests", label: "Contests" },
  { href: "/explore", label: "Explore" },
  { href: "/store", label: "Store" },
  { href: "/contests/new", label: "Launch Contest" },
];

export function SiteHeader() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [me, setMe] = useState<{
    authenticated: boolean;
    email: string | null;
    role: string;
  }>({ authenticated: false, email: null, role: "USER" });

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((data) => setMe(data))
      .catch(() => null);
  }, []);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setMe({ authenticated: false, email: null, role: "USER" });
    router.push("/");
    router.refresh();
  };

  return (
    <header
      className="sticky top-0 z-40 border-b backdrop-blur-md"
      style={{
        borderColor: "var(--border)",
        backgroundColor: "color-mix(in srgb, var(--background) 88%, transparent)",
      }}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="inline-flex items-center">
          <SocinerLogo variant="lockup" size={26} />
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
          {PUBLIC_NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="opacity-80 transition hover:opacity-100"
            >
              {item.label}
            </Link>
          ))}

          {me.authenticated && me.role === "SUPER_ADMIN" && (
            <Link
              href="/admin"
              className="inline-flex items-center gap-1 rounded-full border border-indigo-500/40 bg-indigo-500/10 px-3 py-1 text-xs font-semibold text-indigo-300 hover:bg-indigo-500/20"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Admin
            </Link>
          )}

          {me.authenticated ? (
            <div className="flex items-center gap-3">
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 rounded border px-3 py-1.5 text-xs font-semibold hover:opacity-80"
                style={{ borderColor: "var(--border)" }}
              >
                <User className="h-3.5 w-3.5" />
                Profile
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                title="Sign Out"
                className="opacity-70 hover:opacity-100"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <Link
              href="/auth"
              className="px-4 py-2 text-xs font-semibold"
              style={{
                backgroundColor: "var(--primary)",
                color: "var(--primary-foreground)",
                borderRadius: "var(--radius)",
              }}
            >
              Sign In / Sign Up
            </Link>
          )}
        </nav>

        {/* Mobile Hamburger */}
        <button
          type="button"
          aria-label="Toggle Menu"
          onClick={() => setOpen((v) => !v)}
          className="md:hidden rounded border p-2"
          style={{ borderColor: "var(--border)" }}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Dropdown */}
      {open && (
        <nav
          className="md:hidden border-t px-4 py-4 space-y-2"
          style={{ borderColor: "var(--border)", backgroundColor: "var(--background)" }}
        >
          {PUBLIC_NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className="block rounded-lg px-3 py-2 text-sm font-medium hover:bg-zinc-900"
            >
              {item.label}
            </Link>
          ))}
          {me.authenticated && me.role === "SUPER_ADMIN" && (
            <Link
              href="/admin"
              onClick={() => setOpen(false)}
              className="block rounded-lg px-3 py-2 text-sm font-semibold text-indigo-300 hover:bg-zinc-900"
            >
              Admin God-Mode
            </Link>
          )}
          {me.authenticated ? (
            <>
              <Link
                href="/dashboard"
                onClick={() => setOpen(false)}
                className="block rounded-lg px-3 py-2 text-sm font-medium hover:bg-zinc-900"
              >
                My Profile &amp; Dashboard
              </Link>
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  handleLogout();
                }}
                className="block w-full text-left rounded-lg px-3 py-2 text-sm font-medium text-red-400 hover:bg-zinc-900"
              >
                Sign Out
              </button>
            </>
          ) : (
            <Link
              href="/auth"
              onClick={() => setOpen(false)}
              className="block rounded-lg px-3 py-2 text-sm font-semibold text-indigo-300 hover:bg-zinc-900"
            >
              Sign In / Sign Up
            </Link>
          )}
        </nav>
      )}
    </header>
  );
}
