import Link from "next/link";
import { ShoppingBag } from "lucide-react";

export default function StorePage() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-12 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <ShoppingBag className="h-7 w-7" style={{ color: "var(--accent)" }} />
            Ready-Made Crypto Design Store
          </h1>
          <p className="mt-1 text-sm opacity-75">
            Instant-buy non-winning contest concepts &amp; brand kits settled in USDC.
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
      <div
        className="border p-8 text-center text-sm opacity-80"
        style={{
          backgroundColor: "var(--card)",
          borderColor: "var(--border)",
          borderRadius: "var(--radius)",
        }}
      >
        Browse and list ready-made assets from <Link href="/explore" className="underline">/explore</Link>.
      </div>
    </div>
  );
}
