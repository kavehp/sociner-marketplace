import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ProfileClient, type ProfileData, type ProfileRole } from "./ProfileClient";

export default async function DesignerProfilePage({
  params,
  searchParams,
}: {
  params: Promise<{ username: string }>;
  searchParams: Promise<{ role?: string }>;
}) {
  const { username } = await params;
  const { role: roleQuery } = await searchParams;

  let dbUser: { displayName: string; bio: string; role: string } | null = null;
  if (db) {
    try {
      const [row] = await db
        .select()
        .from(users)
        .where(eq(users.username, username))
        .limit(1);
      if (row) dbUser = row;
    } catch {
      // Fallback to curated showcase
    }
  }

  const resolvedRole: ProfileRole =
    roleQuery === "client" || dbUser?.role === "CLIENT"
      ? "CLIENT"
      : roleQuery === "curator"
        ? "CURATOR"
        : "DESIGNER";

  const profile: ProfileData = {
    username,
    displayName: dbUser?.displayName ?? username.replace(/_/g, " "),
    role: resolvedRole,
    headline:
      dbUser?.bio ||
      (resolvedRole === "CLIENT"
        ? "Web3 Protocol & Venture Studio hosting high-trust design bounties with instant USDT, ETH & BNB settlement."
        : resolvedRole === "CURATOR"
          ? "Design critic & community curator spotlighting standout Web3 identities and DeFi interfaces."
          : "Senior Brand Identity & Web3 Product Designer specializing in minimalist geometric systems and DeFi UX."),
    location: "Remote · Global",
    availability:
      resolvedRole === "CLIENT"
        ? "100% Escrow Verified"
        : resolvedRole === "CURATOR"
          ? "Active Poll Voter"
          : "Available for Bounties",
    specialties:
      resolvedRole === "CLIENT"
        ? ["USDT TRC-20 Escrow", "Brand Bounties", "Split-Pool Payouts"]
        : resolvedRole === "CURATOR"
          ? ["Visual Critique", "Typography", "Web3 Aesthetics"]
          : ["Brand Identity", "DeFi UI/UX", "Vector Systems", "Figma & Illustrator"],
    stats:
      resolvedRole === "CLIENT"
        ? [
            { label: "Escrow Funded", value: "100%" },
            { label: "Total Paid", value: "$42,500" },
            { label: "Avg. Settlement", value: "< 12s" },
            { label: "Bounties Hosted", value: "14" },
          ]
        : resolvedRole === "CURATOR"
          ? [
              { label: "Polls Voted", value: "64" },
              { label: "Moodboards", value: "12" },
              { label: "Assets Collected", value: "9" },
              { label: "Winner Accuracy", value: "88%" },
            ]
          : [
              { label: "Win Rate", value: "34%" },
              { label: "USDT Earned", value: "$18,400" },
              { label: "Contests Won", value: "11" },
              { label: "Appreciations", value: "2.4k" },
            ],
    portfolioItems: [
      {
        id: "work-1",
        title: "ZK-Vault Geometric Identity & Icon System",
        category: "Brand Identity",
        badge: resolvedRole === "CLIENT" ? "2,500 USDT Bounty" : "1st Place Winner",
        imageUrl: "/images/zk-wallet-brand.jpg",
        likes: 342,
        priceUsdc: "180",
      },
      {
        id: "work-2",
        title: "Aura Protocol Analytics & Liquidity Terminal",
        category: "UI/UX & DeFi App",
        badge: resolvedRole === "CLIENT" ? "4,000 USDT Bounty" : "Finalist Pick",
        imageUrl: "/images/defi-ui-kit.jpg",
        likes: 219,
        priceUsdc: "240",
      },
    ],
    pressAwards: [
      {
        title: "Best Web3 Brand System — ZK Wallet Bounty",
        issuer: "Sociner Design Awards",
        year: "2026",
      },
      {
        title: "Featured UI/UX Case Study — Aura DeFi",
        issuer: "Crypto Design Weekly",
        year: "2026",
      },
      {
        title: "Zero-Dispute Escrow Track Record",
        issuer: "On-Chain Verified",
        year: "2025–2026",
      },
    ],
  };

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <main className="flex-1">
        <ProfileClient profile={profile} />
      </main>
      <SiteFooter />
    </div>
  );
}
