import Link from "next/link";
import { ShoppingBag, Lock } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

const STORE_ITEMS = [
  {
    id: "store-1",
    title: "ZK-Rollup Brand Identity & SVG Kit",
    author: "@studio_kael",
    price: "180 USDT",
    chain: "TRON TRC-20",
  },
  {
    id: "store-2",
    title: "24-Piece Web3 Mascot Sticker Pack",
    author: "@nova_type",
    price: "95 USDT",
    chain: "BNB BEP-20",
  },
  {
    id: "store-3",
    title: "Perp DEX Dark Glassmorphism UI Kit",
    author: "@pixel_vortex",
    price: "240 USDT",
    chain: "Ethereum",
  },
];

export default function StorePage() {
  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <main className="flex-1 mx-auto w-full max-w-6xl px-4 sm:px-6 py-12 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <ShoppingBag className="h-7 w-7" style={{ color: "var(--accent)" }} />
              Ready-Made Crypto Design Store
            </h1>
            <p className="mt-1 text-sm opacity-75">
              Instant-buy non-winning contest concepts &amp; brand kits settled in USDT, ETH, BTC, TRON &amp; BNB.
            </p>
          </div>
          <Link
            href="/explore"
            className="border px-4 py-2 text-xs font-semibold"
            style={{ borderColor: "var(--border)", borderRadius: "var(--radius)" }}
          >
            Back to Explore Feed
          </Link>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {STORE_ITEMS.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between border p-6 space-y-4"
              style={{
                backgroundColor: "var(--card)",
                borderColor: "var(--border)",
                borderRadius: "var(--radius)",
              }}
            >
              <div>
                <div className="flex items-center justify-between text-xs opacity-70">
                  <Link
                    href={`/designer/${item.author.replace(/^@/, "")}`}
                    className="hover:underline"
                    style={{ color: "var(--accent)" }}
                  >
                    {item.author}
                  </Link>
                  <span className="inline-flex items-center gap-1">
                    <Lock className="h-3 w-3" /> {item.chain}
                  </span>
                </div>
                <h2 className="mt-3 text-lg font-semibold">{item.title}</h2>
              </div>
              <div className="flex items-center justify-between border-t pt-4" style={{ borderColor: "var(--border)" }}>
                <span className="font-mono font-bold" style={{ color: "var(--accent)" }}>
                  {item.price}
                </span>
                <Link
                  href="/contests/new"
                  className="px-3 py-1.5 text-xs font-semibold"
                  style={{
                    backgroundColor: "var(--primary)",
                    color: "var(--primary-foreground)",
                    borderRadius: "var(--radius)",
                  }}
                >
                  Buy with USDT
                </Link>
              </div>
            </div>
          ))}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
