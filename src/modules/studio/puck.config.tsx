"use client";

import type { Config } from "@puckeditor/core";
import Link from "next/link";
import { ShieldCheck, Zap, ArrowRight, Layers, Heart } from "lucide-react";
import { SocinerLogo } from "@/components/brand/SocinerLogo";
import { StatusBadge } from "@/components/brand/StatusBadge";
import { CryptoMetric } from "@/components/brand/CryptoMetric";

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
              <label className="flex cursor-pointer items-center justify-center rounded-md border border-dashed border-zinc-400 bg-zinc-50 px-3 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-100">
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
                    className="h-12 w-20 rounded-md object-cover border"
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
        badge: "ESCROW LOCKED",
        title: "Craft without borders. Value without waste.",
        subtitle:
          "Launch trustless design bounties, discover independent brand & UI designers, and settle split-pool prizes in USDT, ETH, BTC, TRON & BNB.",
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
            ? "py-14 md:py-20"
            : paddingY === "spacious"
              ? "py-24 md:py-36"
              : "py-20 md:py-28";

        const alignClass = `${mobileAlignment === "left" ? "text-left items-start" : "text-center items-center"} ${
          desktopAlignment === "left" ? "md:text-left md:items-start" : "md:text-center md:items-center"
        }`;

        const ctaJustify = `${mobileAlignment === "left" ? "justify-start" : "justify-center"} ${
          desktopAlignment === "left" ? "md:justify-start" : "md:justify-center"
        }`;

        const hasImage = Boolean(imageUrl?.trim());
        const isSplit = hasImage && (imagePosition === "left" || imagePosition === "right");

        return (
          <section
            className={`relative overflow-hidden border-b px-4 sm:px-6 ${padClass}`}
            style={{ borderColor: "var(--border)" }}
          >
            {hasImage && imagePosition === "background" && (
              <div className="absolute inset-0 -z-10">
                <img
                  src={imageUrl}
                  alt={imageAlt || title}
                  className={`h-full w-full opacity-20 ${imageFit === "contain" ? "object-contain" : "object-cover"}`}
                />
                <div className="absolute inset-0 bg-[#09090B]/70" />
              </div>
            )}

            <div
              className={`mx-auto max-w-6xl ${
                isSplit
                  ? "grid grid-cols-1 items-center gap-10 md:grid-cols-2 md:gap-14"
                  : "flex flex-col items-center"
              }`}
            >
              {hasImage && imagePosition === "top" && (
                <div
                  className="mb-8 w-full max-w-3xl overflow-hidden rounded-md border"
                  style={{ borderColor: "var(--border)" }}
                >
                  <img
                    src={imageUrl}
                    alt={imageAlt || title}
                    className={`max-h-[420px] w-full ${imageFit === "contain" ? "object-contain" : "object-cover"}`}
                  />
                </div>
              )}

              {isSplit && imagePosition === "left" && (
                <div
                  className="overflow-hidden rounded-md border"
                  style={{ borderColor: "var(--border)" }}
                >
                  <img
                    src={imageUrl}
                    alt={imageAlt || title}
                    className={`h-64 w-full sm:h-80 md:h-96 ${imageFit === "contain" ? "object-contain" : "object-cover"}`}
                  />
                </div>
              )}

              <div className={`flex flex-col space-y-6 ${isSplit ? "" : "max-w-4xl"} ${alignClass}`}>
                <div className="flex items-center gap-3">
                  <SocinerLogo variant="animated" size={24} showWordmark={false} />
                  <StatusBadge variant="escrow-locked" label={badge || "ESCROW LOCKED"} />
                </div>
                <h1
                  className="text-3xl font-semibold tracking-tight sm:text-5xl lg:text-6xl"
                  style={{ fontFamily: "var(--font-heading)", letterSpacing: "-0.025em" }}
                >
                  {title}
                </h1>
                <p
                  className="max-w-2xl text-base sm:text-lg leading-relaxed"
                  style={{ color: "var(--muted-foreground)" }}
                >
                  {subtitle}
                </p>
                <div className={`flex flex-wrap gap-3 pt-2 ${ctaJustify}`}>
                  <Link
                    href={primaryCtaHref || "#"}
                    className="inline-flex h-11 items-center gap-2 rounded-md px-6 text-sm font-semibold transition-opacity hover:opacity-90"
                    style={{
                      backgroundColor: "var(--primary)",
                      color: "var(--primary-foreground)",
                    }}
                  >
                    {primaryCtaLabel}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href={secondaryCtaHref || "#"}
                    className="inline-flex h-11 items-center gap-2 rounded-md border px-6 text-sm font-medium transition-colors hover:border-[#3F3F46]"
                    style={{
                      borderColor: "var(--border)",
                      backgroundColor: "var(--card)",
                    }}
                  >
                    {secondaryCtaLabel}
                  </Link>
                </div>
              </div>

              {isSplit && imagePosition === "right" && (
                <div
                  className="overflow-hidden rounded-md border"
                  style={{ borderColor: "var(--border)" }}
                >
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
        <section className="mx-auto max-w-6xl px-4 sm:px-6 py-12">
          <div
            className="grid grid-cols-2 divide-y md:grid-cols-4 md:divide-y-0 md:divide-x rounded-md border"
            style={{
              backgroundColor: "var(--card)",
              borderColor: "var(--border)",
            }}
          >
            {[
              { label: stat1Label, value: stat1Value },
              { label: stat2Label, value: stat2Value },
              { label: stat3Label, value: stat3Value },
              { label: stat4Label, value: stat4Value },
            ].map((s, idx) => (
              <div
                key={idx}
                className="p-6 text-center"
                style={{ borderColor: "var(--border)" }}
              >
                <div className="font-tech text-2xl font-medium sm:text-3xl" style={{ color: "#10B981" }}>
                  {s.value}
                </div>
                <div
                  className="mt-1.5 text-[11px] uppercase tracking-wider"
                  style={{ color: "var(--muted-foreground)" }}
                >
                  {s.label}
                </div>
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
            prize: "2,500",
            unit: "USDT",
            chain: "TRON TRC-20",
            entries: 34,
            ends: "3d 14h left",
            blind: false,
          },
          {
            title: "L2 Rollup Mascot & 3D Sticker Pack",
            prize: "1,200",
            unit: "USDT",
            chain: "BNB BEP-20",
            entries: 19,
            ends: "5d 02h left",
            blind: true,
          },
          {
            title: "Zero-Knowledge Wallet Mobile App",
            prize: "1.50",
            unit: "ETH",
            chain: "Ethereum",
            entries: 52,
            ends: "2d 08h left",
            blind: false,
          },
        ].slice(0, limit || 3);

        return (
          <section
            id="contests"
            className="scroll-mt-24 mx-auto max-w-6xl px-4 sm:px-6 py-16"
          >
            <div className="mb-10 flex flex-wrap items-end justify-between gap-4 border-b pb-6" style={{ borderColor: "var(--border)" }}>
              <div>
                <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight">{heading}</h2>
                <p className="mt-2 text-sm" style={{ color: "var(--muted-foreground)" }}>
                  {subheading}
                </p>
              </div>
              <Link
                href="/contests"
                className="text-xs font-medium hover:underline"
                style={{ color: "#10B981" }}
              >
                View all contests →
              </Link>
            </div>
            <div className="grid gap-6 md:grid-cols-3">
              {sampleContests.map((c, i) => (
                <div
                  key={i}
                  className="flex flex-col justify-between rounded-md border p-6 transition-colors hover:border-[#3F3F46]"
                  style={{
                    backgroundColor: "var(--card)",
                    borderColor: "var(--border)",
                  }}
                >
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <StatusBadge variant="escrow-locked" label={c.chain} />
                      {c.blind && <StatusBadge variant="blind" />}
                    </div>
                    <h3 className="text-base font-semibold leading-snug">{c.title}</h3>
                  </div>
                  <div
                    className="mt-6 flex items-center justify-between border-t pt-4"
                    style={{ borderColor: "var(--border)" }}
                  >
                    <CryptoMetric type="amount" value={c.prize} unit={c.unit} className="text-base" />
                    <CryptoMetric type="timer" value={`${c.entries} entries · ${c.ends}`} />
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
        step1Desc: "Fund via smart contract or verified Exchange deposit with zero fiat friction.",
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
        <section
          className="border-y py-16 px-4 sm:px-6"
          style={{ borderColor: "var(--border)" }}
        >
          <div className="mx-auto max-w-6xl">
            <h2 className="mb-10 text-2xl sm:text-3xl font-semibold tracking-tight">{heading}</h2>
            <div className="grid gap-6 md:grid-cols-3">
              {[
                { icon: ShieldCheck, title: step1Title, desc: step1Desc },
                { icon: Layers, title: step2Title, desc: step2Desc },
                { icon: Zap, title: step3Title, desc: step3Desc },
              ].map((step, i) => (
                <div
                  key={i}
                  className="rounded-md border p-6 transition-colors hover:border-[#3F3F46]"
                  style={{
                    backgroundColor: "var(--card)",
                    borderColor: "var(--border)",
                  }}
                >
                  <step.icon className="h-6 w-6 text-[#10B981]" />
                  <h3 className="mt-4 text-base font-semibold">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed" style={{ color: "var(--muted-foreground)" }}>
                    {step.desc}
                  </p>
                </div>
              ))}
            </div>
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
        subheading: "Craft without borders. Value without waste.",
      },
      render: ({ heading, subheading }) => (
        <section className="mx-auto max-w-6xl px-4 sm:px-6 py-16">
          <div className="mb-8 border-b pb-5" style={{ borderColor: "var(--border)" }}>
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight">{heading}</h2>
            <p className="mt-2 text-sm" style={{ color: "var(--muted-foreground)" }}>
              {subheading}
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {[
              {
                author: "@studio_kael",
                text: "Just dropped 3 logo concepts for the ZK-Wallet bounty. Which direction hits harder?",
                likes: 128,
                verified: true,
              },
              {
                author: "@pixel_vortex",
                text: "Split-pool payouts settled in 4 seconds. Zero friction, zero wasted WIP.",
                likes: 94,
                verified: true,
              },
              {
                author: "@nova_type",
                text: "Poll: Quiet Obsidian minimalism vs. Swiss grid editorial for DeFi terminals?",
                likes: 215,
                verified: false,
              },
            ].map((post, i) => (
              <div
                key={i}
                className="flex flex-col justify-between rounded-md border p-5 transition-colors hover:border-[#3F3F46]"
                style={{
                  backgroundColor: "var(--card)",
                  borderColor: "var(--border)",
                }}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <Link
                      href={`/designer/${post.author.replace(/^@/, "")}`}
                      className="font-tech text-xs font-medium hover:underline"
                      style={{ color: "#10B981" }}
                    >
                      {post.author}
                    </Link>
                    {post.verified ? (
                      <StatusBadge variant="verified" />
                    ) : (
                      <StatusBadge variant="ready-made" />
                    )}
                  </div>
                  <p className="mt-3 text-sm leading-relaxed opacity-90">{post.text}</p>
                </div>
                <div
                  className="font-tech mt-5 flex items-center gap-1.5 border-t pt-3 text-xs"
                  style={{ borderColor: "var(--border)", color: "var(--muted-foreground)" }}
                >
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
        title: "Craft without borders. Value without waste.",
        description:
          "Launch your next design bounty in under 60 seconds with trustless crypto escrow.",
        buttonLabel: "Launch a Contest",
        buttonHref: "/contests/new",
      },
      render: ({ title, description, buttonLabel, buttonHref }) => (
        <section className="mx-auto max-w-5xl px-4 sm:px-6 py-16">
          <div
            className="rounded-md border p-10 text-center space-y-5"
            style={{
              backgroundColor: "var(--card)",
              borderColor: "var(--border)",
            }}
          >
            <div className="flex justify-center">
              <SocinerLogo variant="mark" size={36} />
            </div>
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight">{title}</h2>
            <p
              className="mx-auto max-w-xl text-sm leading-relaxed"
              style={{ color: "var(--muted-foreground)" }}
            >
              {description}
            </p>
            <div className="pt-2">
              <Link
                href={buttonHref || "/contests/new"}
                className="inline-flex h-11 items-center gap-2 rounded-md px-6 text-sm font-semibold transition-opacity hover:opacity-90"
                style={{
                  backgroundColor: "var(--primary)",
                  color: "var(--primary-foreground)",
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
