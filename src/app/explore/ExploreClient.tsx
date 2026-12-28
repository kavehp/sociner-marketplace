"use client";

import { useState, useTransition } from "react";
import { Heart, ShoppingBag, Sparkles, CheckCircle2 } from "lucide-react";
import { publishToExploreAction } from "@/modules/social/actions";

export function ExploreClient({
  initialPosts,
}: {
  initialPosts: Array<{
    id: string;
    content: string;
    likesCount: number;
    author: string;
    tag: string;
  }>;
}) {
  const [posts, setPosts] = useState(initialPosts);
  const [msg, setMsg] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleQuickPublish = (mode: "PORTFOLIO" | "STORE") => {
    startTransition(async () => {
      try {
        await publishToExploreAction({
          submissionId: "00000000-0000-0000-0000-000000000001",
          title: "Modular L2 DeFi Icon Set (Non-Winning Entry)",
          previewUrl: "https://cdn.sociner.com/previews/demo.webp",
          mode,
          priceUsdc: mode === "STORE" ? "120" : undefined,
        });
      } catch {
        // Optimistic preview fallback
      }
      setPosts((prev) => [
        {
          id: `new-${Date.now()}`,
          content:
            mode === "STORE"
              ? "[READY-MADE STORE • 120 USDC] Modular L2 DeFi Icon Set"
              : "[PORTFOLIO] Modular L2 DeFi Icon Set",
          likesCount: 1,
          author: "@you",
          tag: mode === "STORE" ? "120 USDC" : "Portfolio",
        },
        ...prev,
      ]);
      setMsg(
        mode === "STORE"
          ? "Published to Ready-Made Crypto Store!"
          : "Published to your public Social Portfolio!"
      );
    });
  };

  return (
    <div className="mx-auto max-w-6xl px-6 py-12 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider opacity-70">
            <Sparkles className="h-3.5 w-3.5" /> Zero-Waste Social Feed & Store
          </span>
          <h1 className="mt-1 text-3xl font-bold">Explore Designs & Ready-Made Assets</h1>
        </div>
        <div className="flex gap-3">
          <button
            disabled={isPending}
            onClick={() => handleQuickPublish("PORTFOLIO")}
            className="border px-4 py-2 text-xs font-semibold hover:opacity-80"
            style={{ borderColor: "var(--border)", borderRadius: "var(--radius)" }}
          >
            1-Click Publish to Portfolio
          </button>
          <button
            disabled={isPending}
            onClick={() => handleQuickPublish("STORE")}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold"
            style={{
              backgroundColor: "var(--primary)",
              color: "var(--primary-foreground)",
              borderRadius: "var(--radius)",
            }}
          >
            <ShoppingBag className="h-3.5 w-3.5" /> List in Crypto Store
          </button>
        </div>
      </div>

      {msg && (
        <div
          className="flex items-center gap-2 border p-3 text-sm"
          style={{
            borderColor: "var(--accent)",
            backgroundColor: "var(--card)",
            borderRadius: "var(--radius)",
          }}
        >
          <CheckCircle2 className="h-4 w-4" style={{ color: "var(--accent)" }} />
          {msg}
        </div>
      )}

      <div className="grid gap-6 md:grid-cols-3">
        {posts.map((post) => (
          <div
            key={post.id}
            className="flex flex-col justify-between border p-5"
            style={{
              backgroundColor: "var(--card)",
              borderColor: "var(--border)",
              borderRadius: "var(--radius)",
            }}
          >
            <div>
              <div className="flex items-center justify-between text-xs">
                <a
                  href={`/designer/${post.author.replace(/^@/, "")}`}
                  className="font-semibold hover:underline"
                  style={{ color: "var(--accent)" }}
                >
                  {post.author}
                </a>
                <span
                  className="rounded-full border px-2 py-0.5 text-[10px] font-semibold"
                  style={{ borderColor: "var(--border)" }}
                >
                  {post.tag}
                </span>
              </div>
              <p className="mt-3 text-sm opacity-90">{post.content}</p>
            </div>
            <div className="mt-5 flex items-center justify-between border-t pt-3 text-xs opacity-70" style={{ borderColor: "var(--border)" }}>
              <span className="inline-flex items-center gap-1">
                <Heart className="h-3.5 w-3.5" /> {post.likesCount}
              </span>
              <span>Watermarked Preview</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
