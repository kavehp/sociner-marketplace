"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export function AuthHashHandler() {
  const router = useRouter();

  useEffect(() => {
    if (typeof window === "undefined" || !window.location.hash) return;
    const hash = window.location.hash.substring(1);
    const params = new URLSearchParams(hash);
    const accessToken = params.get("access_token");

    if (accessToken) {
      document.cookie = `sb-sociner-auth-token=${encodeURIComponent(
        JSON.stringify({ access_token: accessToken })
      )}; path=/; max-age=3600; SameSite=Lax`;

      window.history.replaceState(null, "", window.location.pathname);
      router.push("/admin");
      router.refresh();
    }
  }, [router]);

  return null;
}
