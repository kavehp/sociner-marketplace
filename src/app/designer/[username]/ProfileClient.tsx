"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import {
  Award,
  CheckCircle2,
  ExternalLink,
  Heart,
  Lock,
  Share2,
  ShieldCheck,
  Sparkles,
  Trophy,
  UserPlus,
  UserCheck,
} from "lucide-react";

export type ProfileRole = "DESIGNER" | "CLIENT" | "CURATOR";

export interface ProfileData {
  username: string;
  displayName: string;
  role: ProfileRole;
  headline: string;
  location: string;
  availability: string;
  specialties: string[];
  stats: Array<{ label: string; value: string }>;
  portfolioItems: Array<{
    id: string;
    title: string;
    category: string;
    badge?: string;
    imageUrl: string;
    likes: number;
    priceUsdc?: string;
  }>;
  pressAwards: Array<{
    title: string;
    issuer: string;
    year: string;
  }>;
}

export function ProfileClient({ profile }: { profile: ProfileData }) {
  const [following, setFollowing] = useState(false);
  const [followerDelta, setFollowerDelta] = useState(0);
  const [likedIds, setLikedIds] = useState<Record<string, boolean>>({});
  const [activeTab, setActiveTab] = useState<"showcase" | "store" | "press">("showcase");
  const [toast, setToast] = useState<string | null>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const tabs: Array<{ id: "showcase" | "store" | "press"; label: string }> = [
    {
      id: "showcase",
      label:
        profile.role === "CLIENT"
          ? "Hosted Contests"
          : profile.role === "CURATOR"
            ? "Curated Collections"
            : "Portfolio & Entries",
    },
    {
      id: "store",
      label:
        profile.role === "CLIENT"
          ? "Escrow & Payouts"
          : "Ready-Made Store",
    },
    {
      id: "press",
      label: "About, Press & Awards",
    },
  ];

  const handleShare = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setToast("Profile & Press Kit link copied to clipboard.");
      setTimeout(() => setToast(null), 3000);
    }
  };

  const handleTabKeyDown = (e: React.KeyboardEvent, index: number) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      const next = (index + 1) % tabs.length;
      setActiveTab(tabs[next].id);
      tabRefs.current[next]?.focus();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      const prev = (index - 1 + tabs.length) % tabs.length;
      setActiveTab(tabs[prev].id);
      tabRefs.current[prev]?.focus();
    }
  };

  const storeItems = profile.portfolioItems.filter((item) => item.priceUsdc);

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8 sm:py-12 space-y-8">
      {/* PR & Social Identity Header */}
      <section
        className="border p-6 sm:p-8 space-y-6"
        style={{
          backgroundColor: "var(--card)",
          borderColor: "var(--border)",
          borderRadius: "var(--radius)",
        }}
      >
        <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
          <div className="flex flex-col sm:flex-row sm:items-center gap-5">
            <div
              className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full border text-2xl font-extrabold uppercase"
              style={{
                borderColor: "var(--accent)",
                backgroundColor: "var(--secondary)",
                color: "var(--accent)",
              }}
              aria-hidden="true"
            >
              {profile.displayName.slice(0, 2)}
            </div>

            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1
                  className="font-extrabold tracking-tight"
                  style={{
                    fontFamily: "var(--font-heading)",
                    fontSize: "clamp(1.5rem, 1rem + 2vw, 2.25rem)",
                    lineHeight: 1.15,
                  }}
                >
                  {profile.displayName}
                </h1>
                <span
                  className="inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold"
                  style={{ borderColor: "var(--accent)", color: "var(--accent)" }}
                >
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  {profile.role === "CLIENT"
                    ? "Verified Host"
                    : profile.role === "CURATOR"
                      ? "Top Curator"
                      : "Verified Designer"}
                </span>
              </div>

              <p className="text-sm opacity-85 max-w-2xl">{profile.headline}</p>

              <div className="flex flex-wrap items-center gap-2 pt-1 text-xs opacity-75">
                <span>@{profile.username}</span>
                <span>·</span>
                <span>{profile.location}</span>
                <span>·</span>
                <span className="font-semibold" style={{ color: "var(--accent)" }}>
                  {profile.availability}
                </span>
                {followerDelta > 0 && (
                  <>
                    <span>·</span>
                    <span>+{followerDelta} new follower</span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Action Buttons (44px+ touch targets) */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setFollowing((prev) => !prev);
                setFollowerDelta((prev) => (following ? prev - 1 : prev + 1));
              }}
              aria-pressed={following}
              className="inline-flex min-h-[44px] items-center gap-2 border px-4 py-2 text-xs font-semibold transition hover:opacity-90"
              style={{
                borderColor: following ? "var(--accent)" : "var(--border)",
                backgroundColor: following ? "var(--secondary)" : "transparent",
                borderRadius: "var(--radius)",
              }}
            >
              {following ? (
                <>
                  <UserCheck className="h-4 w-4" aria-hidden="true" /> Following
                </>
              ) : (
                <>
                  <UserPlus className="h-4 w-4" aria-hidden="true" /> Follow
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleShare}
              className="inline-flex min-h-[44px] items-center gap-2 border px-4 py-2 text-xs font-semibold transition hover:opacity-80"
              style={{ borderColor: "var(--border)", borderRadius: "var(--radius)" }}
            >
              <Share2 className="h-4 w-4" aria-hidden="true" />
              Share Press Kit
            </button>

            <Link
              href={profile.role === "CLIENT" ? "/contests" : "/contests/new"}
              className="inline-flex min-h-[44px] items-center gap-2 px-5 py-2 text-xs font-semibold transition hover:opacity-90"
              style={{
                backgroundColor: "var(--primary)",
                color: "var(--primary-foreground)",
                borderRadius: "var(--radius)",
              }}
            >
              {profile.role === "CLIENT" ? "View Bounties" : "Invite to Bounty"}
            </Link>
          </div>
        </div>

        {/* Specialties */}
        <div className="flex flex-wrap gap-2">
          {profile.specialties.map((tag) => (
            <span
              key={tag}
              className="border px-3 py-1 text-xs opacity-85"
              style={{ borderColor: "var(--border)", borderRadius: "var(--radius)" }}
            >
              {tag}
            </span>
          ))}
        </div>

        {/* Live Feedback Region */}
        <div aria-live="polite" className="min-h-[1rem]">
          {toast && (
            <div className="inline-flex items-center gap-2 text-xs font-medium" style={{ color: "var(--accent)" }}>
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              {toast}
            </div>
          )}
        </div>
      </section>

      {/* Social Proof & Escrow Trust Metrics */}
      <section aria-label="Reputation Metrics" className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {profile.stats.map((stat) => (
          <div
            key={stat.label}
            className="border p-5"
            style={{
              backgroundColor: "var(--card)",
              borderColor: "var(--border)",
              borderRadius: "var(--radius)",
            }}
          >
            <div className="text-xl font-bold sm:text-2xl" style={{ color: "var(--accent)" }}>
              {stat.value}
            </div>
            <div className="mt-1 text-xs uppercase tracking-wider opacity-70">{stat.label}</div>
          </div>
        ))}
      </section>

      {/* Accessible Single-Row Tabs */}
      <section className="space-y-6">
        <div
          role="tablist"
          aria-label="Profile sections"
          className="flex overflow-x-auto border-b gap-6"
          style={{ borderColor: "var(--border)" }}
        >
          {tabs.map((tab, idx) => {
            const isSelected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                ref={(el) => {
                  tabRefs.current[idx] = el;
                }}
                type="button"
                role="tab"
                id={`tab-${tab.id}`}
                aria-selected={isSelected}
                tabIndex={isSelected ? 0 : -1}
                onClick={() => setActiveTab(tab.id)}
                onKeyDown={(e) => handleTabKeyDown(e, idx)}
                className="relative flex-none whitespace-nowrap pb-3 pt-2 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2"
                style={{
                  color: isSelected ? "var(--accent)" : "var(--foreground)",
                  opacity: isSelected ? 1 : 0.7,
                  borderBottom: isSelected ? "3px solid var(--accent)" : "3px solid transparent",
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Tab Panel 1: Showcase */}
        <div
          role="tabpanel"
          aria-labelledby="tab-showcase"
          hidden={activeTab !== "showcase"}
        >
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {profile.portfolioItems.map((item) => {
              const isLiked = Boolean(likedIds[item.id]);
              return (
                <article
                  key={item.id}
                  className="overflow-hidden border flex flex-col justify-between transition hover:translate-y-[-2px]"
                  style={{
                    backgroundColor: "var(--card)",
                    borderColor: "var(--border)",
                    borderRadius: "var(--radius)",
                  }}
                >
                  <div>
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-zinc-900">
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        className="h-full w-full object-cover"
                      />
                      {item.badge && (
                        <span
                          className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold"
                          style={{
                            backgroundColor: "var(--background)",
                            color: "var(--accent)",
                            border: "1px solid var(--border)",
                          }}
                        >
                          <Trophy className="h-3 w-3" aria-hidden="true" />
                          {item.badge}
                        </span>
                      )}
                    </div>
                    <div className="p-5 space-y-1.5">
                      <div className="text-xs opacity-65">{item.category}</div>
                      <h2 className="text-base font-semibold">{item.title}</h2>
                    </div>
                  </div>

                  <div
                    className="flex items-center justify-between border-t px-5 py-3 text-xs"
                    style={{ borderColor: "var(--border)" }}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setLikedIds((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
                      }
                      aria-pressed={isLiked}
                      className="inline-flex min-h-[32px] items-center gap-1.5 opacity-80 hover:opacity-100"
                    >
                      <Heart
                        className="h-4 w-4"
                        style={{ color: isLiked ? "var(--accent)" : "currentColor" }}
                        fill={isLiked ? "currentColor" : "none"}
                        aria-hidden="true"
                      />
                      <span>{item.likes + (isLiked ? 1 : 0)}</span>
                    </button>
                    <span className="inline-flex items-center gap-1 opacity-70">
                      <Lock className="h-3 w-3" aria-hidden="true" /> Watermarked
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        {/* Tab Panel 2: Store / Escrow */}
        <div
          role="tabpanel"
          aria-labelledby="tab-store"
          hidden={activeTab !== "store"}
        >
          {storeItems.length === 0 ? (
            <div
              className="border p-8 text-center text-sm opacity-75"
              style={{ borderColor: "var(--border)", borderRadius: "var(--radius)" }}
            >
              No instant-buy store items listed yet. All contest escrows settle on Base &amp; Arbitrum.
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2">
              {storeItems.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col sm:flex-row gap-4 border p-4"
                  style={{
                    backgroundColor: "var(--card)",
                    borderColor: "var(--border)",
                    borderRadius: "var(--radius)",
                  }}
                >
                  <div className="aspect-[4/3] w-full sm:w-44 shrink-0 overflow-hidden rounded bg-zinc-900">
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-between">
                    <div>
                      <div className="text-xs opacity-65">{item.category}</div>
                      <h3 className="mt-1 font-semibold">{item.title}</h3>
                    </div>
                    <div className="mt-4 flex items-center justify-between">
                      <span className="font-mono font-bold" style={{ color: "var(--accent)" }}>
                        {item.priceUsdc} USDT
                      </span>
                      <Link
                        href="/store"
                        className="inline-flex items-center gap-1 text-xs font-semibold hover:underline"
                      >
                        View in Store <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Tab Panel 3: About, Press & Awards */}
        <div
          role="tabpanel"
          aria-labelledby="tab-press"
          hidden={activeTab !== "press"}
        >
          <div className="grid gap-6 md:grid-cols-2">
            <div
              className="border p-6 space-y-4"
              style={{
                backgroundColor: "var(--card)",
                borderColor: "var(--border)",
                borderRadius: "var(--radius)",
              }}
            >
              <h2 className="text-lg font-bold flex items-center gap-2">
                <Sparkles className="h-5 w-5" style={{ color: "var(--accent)" }} aria-hidden="true" />
                Creative Direction &amp; PR Bio
              </h2>
              <p className="text-sm opacity-80 leading-relaxed">
                {profile.headline} All source deliverables are delivered cleanly via Sociner&apos;s
                zero-trust R2 escrow pipeline with full commercial IP transfer upon settlement.
              </p>
            </div>

            <div
              className="border p-6 space-y-4"
              style={{
                backgroundColor: "var(--card)",
                borderColor: "var(--border)",
                borderRadius: "var(--radius)",
              }}
            >
              <h2 className="text-lg font-bold flex items-center gap-2">
                <Award className="h-5 w-5" style={{ color: "var(--accent)" }} aria-hidden="true" />
                Verified Awards &amp; Press Recognition
              </h2>
              <ul className="space-y-3 text-sm">
                {profile.pressAwards.map((award, i) => (
                  <li
                    key={i}
                    className="flex items-center justify-between border-b pb-2 last:border-b-0"
                    style={{ borderColor: "var(--border)" }}
                  >
                    <div>
                      <div className="font-semibold">{award.title}</div>
                      <div className="text-xs opacity-65">{award.issuer}</div>
                    </div>
                    <span className="font-mono text-xs opacity-75">{award.year}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
