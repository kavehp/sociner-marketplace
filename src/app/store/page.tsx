import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { StatusBadge } from "@/components/brand/StatusBadge";
import { CryptoMetric } from "@/components/brand/CryptoMetric";
import { Card, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

const STORE_ITEMS = [
  {
    id: "store-1",
    title: "ZK-Rollup Brand Identity & SVG Kit",
    author: "@studio_kael",
    price: "180",
    unit: "USDT",
    chain: "TRON TRC-20",
    imageUrl: "/images/zk-wallet-brand.jpg",
  },
  {
    id: "store-2",
    title: "24-Piece Web3 Mascot Sticker Pack",
    author: "@nova_type",
    price: "95",
    unit: "USDT",
    chain: "BNB BEP-20",
    imageUrl: "/images/mascot-stickers.jpg",
  },
  {
    id: "store-3",
    title: "Perp DEX Dark Glassmorphism UI Kit",
    author: "@pixel_vortex",
    price: "240",
    unit: "USDT",
    chain: "Ethereum",
    imageUrl: "/images/defi-ui-kit.jpg",
  },
];

export default function StorePage() {
  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <main className="flex-1 mx-auto w-full max-w-6xl px-4 sm:px-6 py-12 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border)] pb-6">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight flex items-center gap-2.5">
              <ShoppingBag className="h-7 w-7 text-[#10B981]" />
              Ready-Made Crypto Design Store
            </h1>
            <p className="mt-1.5 text-sm text-[var(--muted-foreground)]">
              Instant-buy non-winning contest concepts &amp; brand kits settled in USDT, ETH, BTC, TRON &amp; BNB.
            </p>
          </div>
          <Link
            href="/explore"
            className="inline-flex h-9 items-center rounded-md border border-[var(--border)] px-4 text-xs font-medium hover:border-[#3F3F46]"
          >
            Back to Explore Feed
          </Link>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {STORE_ITEMS.map((item) => (
            <Card key={item.id} className="overflow-hidden flex flex-col justify-between">
              <div>
                <div className="aspect-[4/3] w-full overflow-hidden bg-zinc-900 border-b border-[var(--border)]">
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    className="h-full w-full object-cover"
                  />
                </div>
                <CardHeader className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <Link
                      href={`/designer/${item.author.replace(/^@/, "")}`}
                      className="font-tech text-xs text-[#10B981] hover:underline"
                    >
                      {item.author}
                    </Link>
                    <StatusBadge variant="ready-made" label={item.chain} />
                  </div>
                  <CardTitle className="text-base">{item.title}</CardTitle>
                </CardHeader>
              </div>
              <CardFooter className="justify-between border-t border-[var(--border)] pt-4">
                <CryptoMetric type="amount" value={item.price} unit={item.unit} className="text-base" />
                <Link
                  href="/contests/new"
                  className="inline-flex h-8 items-center rounded-md px-3 text-xs font-semibold transition-opacity hover:opacity-90"
                  style={{
                    backgroundColor: "var(--primary)",
                    color: "var(--primary-foreground)",
                  }}
                >
                  Buy with USDT
                </Link>
              </CardFooter>
            </Card>
          ))}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
