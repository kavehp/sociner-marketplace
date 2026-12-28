import { Suspense } from "react";
import { desc } from "drizzle-orm";
import { db } from "@/db";
import { socialPosts } from "@/db/schema";
import { ExploreClient } from "./ExploreClient";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

async function ExploreContent() {
  let posts = [
    {
      id: "demo-1",
      content: "[READY-MADE STORE • 180 USDT] ZK-Rollup Brand Identity & SVG Kit",
      likesCount: 84,
      author: "@studio_kael",
      tag: "180 USDT",
    },
    {
      id: "demo-2",
      content: "[PORTFOLIO] Dark Glassmorphism Perp DEX Dashboard Concept",
      likesCount: 142,
      author: "@pixel_vortex",
      tag: "Portfolio",
    },
    {
      id: "demo-3",
      content: "[READY-MADE STORE • 95 USDT] 24-Piece Web3 Mascot Sticker Pack",
      likesCount: 61,
      author: "@nova_type",
      tag: "95 USDT",
    },
  ];

  if (db) {
    try {
      const rows = await db
        .select()
        .from(socialPosts)
        .orderBy(desc(socialPosts.createdAt))
        .limit(24);
      if (rows.length > 0) {
        posts = rows.map((r) => ({
          id: r.id,
          content: r.content,
          likesCount: r.likesCount,
          author: "@designer",
          tag: r.content.includes("STORE") ? "Crypto Store" : "Portfolio",
        }));
      }
    } catch {
      // fallback to demo posts
    }
  }

  return <ExploreClient initialPosts={posts} />;
}

export default function ExplorePage() {
  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <main className="flex-1">
        <Suspense fallback={<div className="p-12 text-center text-sm opacity-70">Loading Explore...</div>}>
          <ExploreContent />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}
