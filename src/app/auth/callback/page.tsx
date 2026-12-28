"use client";

import { useEffect } from "react";

export default function AuthCallbackPage() {
  useEffect(() => {
    const hash = window.location.hash ? window.location.hash.substring(1) : "";
    const params = new URLSearchParams(hash);
    const accessToken = params.get("access_token");

    if (accessToken) {
      document.cookie = `sb-sociner-auth-token=${encodeURIComponent(
        JSON.stringify({ access_token: accessToken })
      )}; path=/; max-age=2592000; SameSite=Lax`;
      window.location.replace("/dashboard");
    } else {
      window.location.replace("/auth");
    }
  }, []);

  return (
    <main className="min-h-screen flex items-center justify-center px-6 text-sm opacity-75">
      Completing Google Sign-In...
    </main>
  );
}
