"use client";

import type { Config } from "@puckeditor/core";
import Link from "next/link";
import { ShieldCheck, Sparkles, Trophy, Zap, ArrowRight, Lock, Layers, Heart } from "lucide-react";

type HeroProps = {
  badge: string;
  title: string;
  subtitle: string;
  primaryCtaLabel: string;
  primaryCtaHref: string;
  secondaryCtaLabel: string;
  secondaryCtaHref: string;
};

type ActiveContestsGridProps = {
  heading: string;
  subheading: string;
  limit: number;
};

type SocialFeedMasonryProps = {
  heading: string;
  subheading: string;
};

type HowCryptoEscrowWorksProps = {
  heading: string;
  step1Title: string;
  step1Desc: string;
  step2Title: string;
  step2Desc: string;
  step3Title: string;
  step3Desc: string;
};

type StatsBannerProps = {
  stat1Label: string;
  stat1Value: string;
  stat2Label: string;
  stat2Value: string;
  stat3Label: string;
  stat3Value: string;
  stat4Label: string;
  stat4Value: string;
};

type RichCTAProps = {
  title: string;
  description: string;
  buttonLabel: string;
  buttonHref: string;
};

export type SocinerPuckProps = {
  HeroSection: HeroProps;
  ActiveContestsGrid: ActiveContestsGridProps;
  SocialFeedMasonry: SocialFeedMasonryProps;
  HowCryptoEscrowWorks: HowCryptoEscrowWorksProps;
  StatsBanner: StatsBannerProps;
  RichCTA: RichCTAProps;
};

export const puckConfig: Config<SocinerPuckProps> = {
  components: {
    HeroSection: {
      fields: {
        badge: { type: "text" },
        title: { type: "text" },
        subtitle: { type: "textarea" },
        primaryCtaLabel: { type: "text" },
        primaryCtaHref: { type: "text" },
        secondaryCtaLabel: { type: "text" },
        secondaryCtaHref: { type: "text" },
      },
      defaultProps: {
        badge: "100% ON-CHAIN & CEX ESCROW",
        title: "Design Contests Powered by Instant Crypto Escrow",
        subtitle:
          "Launch trustless design bounties, discover top Web3 & brand designers, and settle split-pool prizes in USDC.",
        primaryCtaLabel: "Launch a Contest",
        primaryCtaHref: "/admin/studio",
        secondaryCtaLabel: "Explore Active Pools",
        secondaryCtaHref: "#contests",
      },
      render: ({
        badge,
        title,
        subtitle,
        primaryCtaLabel,
        primaryCtaHref,
        secondaryCtaLabel,
        secondaryCtaHref,
      }) => (
        <section className="relative overflow-hidden py-24 px-6 text-center">
          <div className="mx-auto max-w-4xl space-y-6">
            <span
              className="inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-semibold tracking-wider uppercase"
              style={{ borderColor: "var(--border)", color: "var(--accent)" }}
            >
              <Sparkles className="h-3.5 w-3.5" />
              {badge}
            </span>
            <h1
              className="text-4xl font-extrabold tracking-tight sm:text-6xl"
              style={{ fontFamily: "var(--font-heading)" }}
            >
              {title}
            </h1>
            <p className="mx-auto max-w-2xl text-lg opacity-80">{subtitle}</p>
            <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
              <Link
                href={primaryCtaHref || "#"}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold transition hover:opacity-90"
                style={{
                  backgroundColor: "var(--primary)",
                  color: "var(--primary-foreground)",
                  borderRadius: "var(--radius)",
                }}
              >
                {primaryCtaLabel}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href={secondaryCtaHref || "#"}
                className="inline-flex items-center gap-2 border px-6 py-3 text-sm font-semibold transition hover:opacity-80"
                style={{
                  borderColor: "var(--border)",
                  borderRadius: "var(--radius)",
                }}
              >
                {secondaryCtaLabel}
              </Link>
            </div>
          </div>
        </section>
      ),
    },

    StatsBanner: {
      fields: {
        stat1Label: { type: "text" },
        stat1Value: { type: "text" },
        stat2Label: { type: "text" },
        stat2Value: { type: "text" },
        stat3Label: { type: "text" },
        stat3Value: { type: "text" },
        stat4Label: { type: "text" },
        stat4Value: { type: "text" },
      },
      defaultProps: {
        stat1Label: "Total Prize Pool Locked",
        stat1Value: "$1,420,500",
        stat2Label: "Active Design Contests",
        stat2Value: "48",
        stat3Label: "Verified Designers",
        stat3Value: "12,800+",
        stat4Label: "Avg. Escrow Settlement",
        stat4Value: "< 12s",
      },
      render: ({
        stat1Label,
        stat1Value,
        stat2Label,
        stat2Value,
        stat3Label,
        stat3Value,
        stat4Label,
        stat4Value,
      }) => (
        <section className="mx-auto max-w-6xl px-6 py-8">
          <div
            className="grid grid-cols-2 gap-6 border p-8 md:grid-cols-4"
            style={{
              backgroundColor: "var(--card)",
              borderColor: "var(--border)",
              borderRadius: "var(--radius)",
            }}
          >
            {[
              { label: stat1Label, value: stat1Value },
              { label: stat2Label, value: stat2Value },
              { label: stat3Label, value: stat3Value },
              { label: stat4Label, value: stat4Value },
            ].map((s, idx) => (
              <div key={idx} className="text-center">
                <div className="text-2xl font-bold sm:text-3xl" style={{ color: "var(--accent)" }}>
                  {s.value}
                </div>
                <div className="mt-1 text-xs uppercase tracking-wider opacity-70">{s.label}</div>
              </div>
            ))}
          </div>
        </section>
      ),
    },

    ActiveContestsGrid: {
      fields: {
        heading: { type: "text" },
        subheading: { type: "text" },
        limit: { type: "number" },
      },
      defaultProps: {
        heading: "Live Crypto Design Contests",
        subheading: "Guaranteed prize pools locked in L2 smart contracts.",
        limit: 3,
      },
      render: ({ heading, subheading, limit }) => {
        const sampleContests = [
          {
            title: "DeFi Yield Aggregator Brand & UI Kit",
            prize: "2,500 USDC",
            chain: "Base",
            entries: 34,
            ends: "3d left",
          },
          {
            title: "L2 RollupMascot & 3D Sticker Pack",
            prize: "1,200 USDC",
            chain: "Arbitrum",
            entries: 19,
            ends: "5d left",
          },
          {
            title: "Zero-Knowledge Wallet Mobile App",
            prize: "4,000 USDC",
            chain: "Base",
            entries: 52,
            ends: "2d left",
          },
        ].slice(0, limit || 3);

        return (
          <section id="contests" className="mx-auto max-w-6xl px-6 py-16">
            <div className="mb-10 flex items-end justify-between">
              <div>
                <h2 className="text-3xl font-bold">{heading}</h2>
                <p className="mt-2 opacity-75">{subheading}</p>
              </div>
            </div>
            <div className="grid gap-6 md:grid-cols-3">
              {sampleContests.map((c, i) => (
                <div
                  key={i}
                  className="flex flex-col justify-between border p-6 transition hover:translate-y-[-2px]"
                  style={{
                    backgroundColor: "var(--card)",
                    borderColor: "var(--border)",
                    borderRadius: "var(--radius)",
                  }}
                >
                  <div>
                    <div className="flex items-center justify-between text-xs opacity-70">
                      <span className="inline-flex items-center gap-1 font-medium">
                        <Lock className="h-3 w-3" /> {c.chain} Escrow
                      </span>
                      <span>{c.ends}</span>
                    </div>
                    <h3 className="mt-3 text-lg font-semibold">{c.title}</h3>
                  </div>
                  <div className="mt-6 flex items-center justify-between border-t pt-4" style={{ borderColor: "var(--border)" }}>
                    <span className="inline-flex items-center gap-1.5 font-bold" style={{ color: "var(--accent)" }}>
                      <Trophy className="h-4 w-4" /> {c.prize}
                    </span>
                    <span className="text-xs opacity-70">{c.entries} entries</span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        );
      },
    },

    HowCryptoEscrowWorks: {
      fields: {
        heading: { type: "text" },
        step1Title: { type: "text" },
        step1Desc: { type: "textarea" },
        step2Title: { type: "text" },
        step2Desc: { type: "textarea" },
        step3Title: { type: "text" },
        step3Desc: { type: "textarea" },
      },
      defaultProps: {
        heading: "Dual Crypto Escrow Architecture",
        step1Title: "1. Lock Prize Pool",
        step1Desc: "Fund via Base/Arbitrum smart contract or verified Exchange deposit.",
        step2Title: "2. Watermarked Submissions",
        step2Desc: "Designers upload raw sources to private R2; clients review watermarked previews.",
        step3Title: "3. Instant Split-Pool Payout",
        step3Desc: "Select winners to release escrow automatically and unlock source files.",
      },
      render: ({
        heading,
        step1Title,
        step1Desc,
        step2Title,
        step2Desc,
        step3Title,
        step3Desc,
      }) => (
        <section className="mx-auto max-w-6xl px-6 py-16">
          <h2 className="mb-10 text-center text-3xl font-bold">{heading}</h2>
          <div className="grid gap-6 md:grid-cols-3">
            {[
              { icon: ShieldCheck, title: step1Title, desc: step1Desc },
              { icon: Layers, title: step2Title, desc: step2Desc },
              { icon: Zap, title: step3Title, desc: step3Desc },
            ].map((step, i) => (
              <div
                key={i}
                className="border p-6"
                style={{
                  backgroundColor: "var(--card)",
                  borderColor: "var(--border)",
                  borderRadius: "var(--radius)",
                }}
              >
                <step.icon className="h-8 w-8" style={{ color: "var(--primary)" }} />
                <h3 className="mt-4 text-lg font-semibold">{step.title}</h3>
                <p className="mt-2 text-sm opacity-75">{step.desc}</p>
              </div>
            ))}
          </div>
        </section>
      ),
    },

    SocialFeedMasonry: {
      fields: {
        heading: { type: "text" },
        subheading: { type: "text" },
      },
      defaultProps: {
        heading: "Community Pulse & Design Polls",
        subheading: "Vote on WIP concepts and follow top creators.",
      },
      render: ({ heading, subheading }) => (
        <section className="mx-auto max-w-6xl px-6 py-16">
          <div className="mb-8">
            <h2 className="text-3xl font-bold">{heading}</h2>
            <p className="mt-2 opacity-75">{subheading}</p>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {[
              {
                author: "@studio_kael",
                text: "Just dropped 3 logo concepts for the ZK-Wallet bounty. Which direction hits harder?",
                likes: 128,
              },
              {
                author: "@pixel_vortex",
                text: "Split-pool payouts on Base settled in 4 seconds. Zero friction.",
                likes: 94,
              },
              {
                author: "@nova_type",
                text: "Poll: Dark glassmorphism vs. brutalist mono for DeFi dashboards?",
                likes: 215,
              },
            ].map((post, i) => (
              <div
                key={i}
                className="border p-5"
                style={{
                  backgroundColor: "var(--card)",
                  borderColor: "var(--border)",
                  borderRadius: "var(--radius)",
                }}
              >
                <div className="text-sm font-semibold" style={{ color: "var(--accent)" }}>
                  {post.author}
                </div>
                <p className="mt-2 text-sm opacity-85">{post.text}</p>
                <div className="mt-4 flex items-center gap-1.5 text-xs opacity-65">
                  <Heart className="h-3.5 w-3.5" /> {post.likes}
                </div>
              </div>
            ))}
          </div>
        </section>
      ),
    },

    RichCTA: {
      fields: {
        title: { type: "text" },
        description: { type: "textarea" },
        buttonLabel: { type: "text" },
        buttonHref: { type: "text" },
      },
      defaultProps: {
        title: "Ready to run your next design bounty?",
        description: "Customize every pixel of this marketplace from the God-Mode Admin Studio.",
        buttonLabel: "Open God-Mode Admin",
        buttonHref: "/admin",
      },
      render: ({ title, description, buttonLabel, buttonHref }) => (
        <section className="mx-auto max-w-5xl px-6 py-16">
          <div
            className="border p-10 text-center"
            style={{
              backgroundColor: "var(--card)",
              borderColor: "var(--border)",
              borderRadius: "var(--radius)",
            }}
          >
            <h2 className="text-3xl font-bold">{title}</h2>
            <p className="mx-auto mt-3 max-w-xl opacity-75">{description}</p>
            <div className="mt-6">
              <Link
                href={buttonHref || "/admin"}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold"
                style={{
                  backgroundColor: "var(--primary)",
                  color: "var(--primary-foreground)",
                  borderRadius: "var(--radius)",
                }}
              >
                {buttonLabel}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>
      ),
    },
  },
};
