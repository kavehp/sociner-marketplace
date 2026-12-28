"use client";

import { useEffect } from "react";

export function AuthHashHandler() {
  useEffect(() => {
    if (typeof window === "undefined" || !window.location.hash) return;
    if (window.location.pathname === "/auth/callback") return;

    const hash = window.location.hash.substring(1);
    const params = new URLSearchParams(hash);
    const accessToken = params.get("access_token");

    if (accessToken) {
      document.cookie = `sb-sociner-auth-token=${encodeURIComponent(
        JSON.stringify({ access_token: accessToken })
      )}; path=/; max-age=2592000; SameSite=Lax`;

      window.location.replace("/dashboard");
    }
  }, []);

  return null;
}
