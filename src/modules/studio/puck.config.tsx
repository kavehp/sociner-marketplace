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
  imageUrl: string;
  imageAlt: string;
  imagePosition: "right" | "left" | "background" | "top";
  imageFit: "cover" | "contain";
  mobileAlignment: "center" | "left";
  desktopAlignment: "center" | "left";
  paddingY: "compact" | "normal" | "spacious";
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
        imageUrl: {
          type: "custom",
          label: "Hero Image",
          render: ({ value, onChange }) => (
            <div className="space-y-2">
              <label className="flex cursor-pointer items-center justify-center rounded border border-dashed border-zinc-400 bg-zinc-50 px-3 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-100">
                {value ? "Change Image" : "Upload Image"}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const fd = new FormData();
                    fd.append("file", file);
                    const res = await fetch("/api/admin/upload", {
                      method: "POST",
                      body: fd,
                    });
                    const json = await res.json();
                    if (json.ok && json.url) {
                      onChange(json.url);
                    }
                  }}
                />
              </label>
              {value && (
                <div className="flex items-center justify-between gap-2">
                  <img
                    src={value}
                    alt="Preview"
                    className="h-12 w-20 rounded object-cover border"
                  />
                  <button
                    type="button"
                    onClick={() => onChange("")}
                    className="text-xs text-red-600 hover:underline"
                  >
                    Remove
                  </button>
                </div>
              )}
            </div>
          ),
        },
        imageAlt: { type: "text", label: "Image Alt Text" },
        imagePosition: {
          type: "select",
          label: "Image Position (Responsive)",
          options: [
            { label: "Right (Split Desktop / Top Mobile)", value: "right" },
            { label: "Left (Split Desktop / Top Mobile)", value: "left" },
            { label: "Top (Stacked)", value: "top" },
            { label: "Full Background", value: "background" },
          ],
        },
        imageFit: {
          type: "select",
          label: "Image Fit",
          options: [
            { label: "Cover", value: "cover" },
            { label: "Contain", value: "contain" },
          ],
        },
        mobileAlignment: {
          type: "select",
          label: "Mobile Text Alignment",
          options: [
            { label: "Center", value: "center" },
            { label: "Left", value: "left" },
          ],
        },
        desktopAlignment: {
          type: "select",
          label: "Desktop Text Alignment",
          options: [
            { label: "Center", value: "center" },
            { label: "Left", value: "left" },
          ],
        },
        paddingY: {
          type: "select",
          label: "Vertical Padding",
          options: [
            { label: "Compact", value: "compact" },
            { label: "Normal", value: "normal" },
            { label: "Spacious", value: "spacious" },
          ],
        },
      },
      defaultProps: {
        badge: "100% ON-CHAIN & CEX ESCROW",
        title: "Design Contests Powered by Instant Crypto Escrow",
        subtitle:
          "Launch trustless design bounties, discover top Web3 & brand designers, and settle split-pool prizes in USDT, ETH, BTC, TRON & BNB.",
        primaryCtaLabel: "Launch a Contest",
        primaryCtaHref: "/contests/new",
        secondaryCtaLabel: "Explore Active Pools",
        secondaryCtaHref: "#contests",
        imageUrl: "",
        imageAlt: "Sociner Hero Preview",
        imagePosition: "right",
        imageFit: "cover",
        mobileAlignment: "center",
        desktopAlignment: "center",
        paddingY: "normal",
      },
      render: ({
        badge,
        title,
        subtitle,
        primaryCtaLabel,
        primaryCtaHref,
        secondaryCtaLabel,
        secondaryCtaHref,
        imageUrl,
        imageAlt,
        imagePosition,
        imageFit,
        mobileAlignment,
        desktopAlignment,
        paddingY,
      }) => {
        const padClass =
          paddingY === "compact"
            ? "py-12 md:py-16"
            : paddingY === "spacious"
              ? "py-24 md:py-36"
              : "py-16 md:py-24";

        const alignClass = `${mobileAlignment === "left" ? "text-left items-start" : "text-center items-center"} ${
          desktopAlignment === "left" ? "md:text-left md:items-start" : "md:text-center md:items-center"
        }`;

        const ctaJustify = `${mobileAlignment === "left" ? "justify-start" : "justify-center"} ${
          desktopAlignment === "left" ? "md:justify-start" : "md:justify-center"
        }`;

        const hasImage = Boolean(imageUrl?.trim());
        const isSplit = hasImage && (imagePosition === "left" || imagePosition === "right");

        return (
          <section className={`relative overflow-hidden px-4 sm:px-6 ${padClass}`}>
            {hasImage && imagePosition === "background" && (
              <div className="absolute inset-0 -z-10">
                <img
                  src={imageUrl}
                  alt={imageAlt || title}
                  className={`h-full w-full opacity-25 ${imageFit === "contain" ? "object-contain" : "object-cover"}`}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
              </div>
            )}

            <div
              className={`mx-auto max-w-6xl ${
                isSplit
                  ? "grid grid-cols-1 items-center gap-8 md:grid-cols-2 md:gap-12"
                  : "flex flex-col items-center"
              }`}
            >
              {hasImage && imagePosition === "top" && (
                <div className="mb-8 w-full max-w-3xl overflow-hidden border" style={{ borderColor: "var(--border)", borderRadius: "var(--radius)" }}>
                  <img
                    src={imageUrl}
                    alt={imageAlt || title}
                    className={`max-h-[420px] w-full ${imageFit === "contain" ? "object-contain" : "object-cover"}`}
                  />
                </div>
              )}

              {isSplit && imagePosition === "left" && (
                <div className="overflow-hidden border" style={{ borderColor: "var(--border)", borderRadius: "var(--radius)" }}>
                  <img
                    src={imageUrl}
                    alt={imageAlt || title}
                    className={`h-64 w-full sm:h-80 md:h-96 ${imageFit === "contain" ? "object-contain" : "object-cover"}`}
                  />
                </div>
              )}

              <div className={`flex flex-col space-y-5 ${isSplit ? "" : "max-w-4xl"} ${alignClass}`}>
                <span
                  className="inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-semibold tracking-wider uppercase"
                  style={{ borderColor: "var(--border)", color: "var(--accent)" }}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  {badge}
                </span>
                <h1
                  className="text-3xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl"
                  style={{ fontFamily: "var(--font-heading)" }}
                >
                  {title}
                </h1>
                <p className="max-w-2xl text-base opacity-80 sm:text-lg">{subtitle}</p>
                <div className={`flex flex-wrap gap-3 pt-2 ${ctaJustify}`}>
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

              {isSplit && imagePosition === "right" && (
                <div className="overflow-hidden border" style={{ borderColor: "var(--border)", borderRadius: "var(--radius)" }}>
                  <img
                    src={imageUrl}
                    alt={imageAlt || title}
                    className={`h-64 w-full sm:h-80 md:h-96 ${imageFit === "contain" ? "object-contain" : "object-cover"}`}
                  />
                </div>
              )}
            </div>
          </section>
        );
      },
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
            prize: "2,500 USDT",
            chain: "TRON TRC-20",
            entries: 34,
            ends: "3d left",
          },
          {
            title: "L2 Rollup Mascot & 3D Sticker Pack",
            prize: "1,200 USDT",
            chain: "BNB BEP-20",
            entries: 19,
            ends: "5d left",
          },
          {
            title: "Zero-Knowledge Wallet Mobile App",
            prize: "1.5 ETH",
            chain: "Ethereum",
            entries: 52,
            ends: "2d left",
          },
        ].slice(0, limit || 3);

        return (
          <section id="contests" className="scroll-mt-24 mx-auto max-w-6xl px-6 py-16">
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
