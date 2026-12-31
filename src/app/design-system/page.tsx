import { Heart, Lock } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { SocinerLogo } from "@/components/brand/SocinerLogo";
import { StatusBadge } from "@/components/brand/StatusBadge";
import { CryptoMetric } from "@/components/brand/CryptoMetric";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const COLOR_SWATCHES = [
  { name: "Deep Obsidian", hex: "#09090B", role: "Primary Dark Background" },
  { name: "Surface / Card", hex: "#111114", role: "Elevated Container Surface" },
  { name: "Crisp White", hex: "#FAFAFA", role: "Primary Text / Foreground" },
  { name: "Hairline Slate", hex: "#27272A", role: "1px Structural Borders" },
  { name: "Muted Zinc", hex: "#A1A1AA", role: "Secondary / Muted Copy" },
  { name: "Emerald Signal", hex: "#10B981", role: "Live Dots, Verified, Primary CTAs" },
  { name: "Gallery White", hex: "#FFFFFF", role: "Light Mode Surface" },
  { name: "Gallery Border", hex: "#E4E4E7", role: "Light Mode 1px Border" },
];

export default function DesignSystemPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />

      <main className="flex-1 mx-auto w-full max-w-6xl px-4 sm:px-6 py-12 space-y-16">
        {/* Header */}
        <section className="border-b pb-8 space-y-3" style={{ borderColor: "var(--border)" }}>
          <div className="flex items-center gap-3">
            <StatusBadge variant="verified" label="QUIET ARCHITECTURE v1.0" />
            <span className="font-tech text-xs text-[var(--muted-foreground)]">
              SWISS MINIMALISM · ZERO DROP SHADOWS
            </span>
          </div>
          <h1
            className="text-3xl sm:text-5xl font-semibold tracking-tight"
            style={{ fontFamily: "var(--font-heading)", letterSpacing: "-0.025em" }}
          >
            Sociner Design System
          </h1>
          <p className="max-w-2xl text-sm sm:text-base text-[var(--muted-foreground)]">
            Craft without borders. Value without waste. Live verification of brand tokens,
            Eclipse Node geometry, typography, and Quiet Architecture UI primitives.
          </p>
        </section>

        {/* 1. Eclipse Node Logo System */}
        <section className="space-y-6">
          <h2 className="text-xl font-semibold tracking-tight">1. Eclipse Node Logo System</h2>
          <div className="grid gap-6 md:grid-cols-2">
            {/* Deep Obsidian Surface */}
            <div className="rounded-md border border-[#27272A] bg-[#09090B] p-6 text-[#FAFAFA] space-y-6">
              <div className="flex items-center justify-between border-b border-[#27272A] pb-3">
                <span className="font-tech text-xs text-[#A1A1AA]">DARK · #09090B</span>
                <div className="flex items-center gap-2">
                  <span className="font-tech text-[11px] text-[#A1A1AA]">16px Favicon:</span>
                  <SocinerLogo variant="mark" size={16} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-6 items-center">
                <div className="space-y-1.5">
                  <div className="font-tech text-[11px] text-[#A1A1AA]">lockup</div>
                  <SocinerLogo variant="lockup" size={28} />
                </div>
                <div className="space-y-1.5">
                  <div className="font-tech text-[11px] text-[#A1A1AA]">mark</div>
                  <SocinerLogo variant="mark" size={32} />
                </div>
                <div className="space-y-1.5">
                  <div className="font-tech text-[11px] text-[#A1A1AA]">watermark</div>
                  <SocinerLogo variant="watermark" size={32} />
                </div>
                <div className="space-y-1.5">
                  <div className="font-tech text-[11px] text-[#A1A1AA]">animated</div>
                  <SocinerLogo variant="animated" size={32} />
                </div>
              </div>
            </div>

            {/* Gallery White Surface */}
            <div className="rounded-md border border-[#E4E4E7] bg-[#FAFAFA] p-6 text-[#09090B] space-y-6">
              <div className="flex items-center justify-between border-b border-[#E4E4E7] pb-3">
                <span className="font-tech text-xs text-[#71717A]">LIGHT · #FAFAFA</span>
                <div className="flex items-center gap-2">
                  <span className="font-tech text-[11px] text-[#71717A]">16px Favicon:</span>
                  <SocinerLogo variant="mark" size={16} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-6 items-center">
                <div className="space-y-1.5">
                  <div className="font-tech text-[11px] text-[#71717A]">lockup</div>
                  <SocinerLogo variant="lockup" size={28} />
                </div>
                <div className="space-y-1.5">
                  <div className="font-tech text-[11px] text-[#71717A]">mark</div>
                  <SocinerLogo variant="mark" size={32} />
                </div>
                <div className="space-y-1.5">
                  <div className="font-tech text-[11px] text-[#71717A]">watermark</div>
                  <SocinerLogo variant="watermark" size={32} />
                </div>
                <div className="space-y-1.5">
                  <div className="font-tech text-[11px] text-[#71717A]">animated</div>
                  <SocinerLogo variant="animated" size={32} />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Color Tokens */}
        <section className="space-y-6">
          <h2 className="text-xl font-semibold tracking-tight">2. Color Tokens</h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {COLOR_SWATCHES.map((swatch) => (
              <div
                key={swatch.name}
                className="rounded-md border border-[var(--border)] bg-[var(--card)] p-4 space-y-3"
              >
                <div
                  className="h-12 w-full rounded-md border border-[var(--border)]"
                  style={{ backgroundColor: swatch.hex }}
                />
                <div>
                  <div className="text-sm font-semibold">{swatch.name}</div>
                  <div className="font-tech text-xs text-[#10B981]">{swatch.hex}</div>
                  <div className="mt-1 text-xs text-[var(--muted-foreground)]">{swatch.role}</div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 3. Typography Scale */}
        <section className="space-y-6">
          <h2 className="text-xl font-semibold tracking-tight">3. Typography Scale</h2>
          <Card>
            <CardContent className="pt-6 space-y-6">
              <div className="border-b border-[var(--border)] pb-4">
                <span className="font-tech text-xs text-[var(--muted-foreground)]">
                  HEADING · Space Grotesk (500 / 600 / 700)
                </span>
                <p
                  className="mt-2 text-3xl font-semibold tracking-tight"
                  style={{ fontFamily: "var(--font-heading)" }}
                >
                  Design Contests Without Borders.
                </p>
              </div>
              <div className="border-b border-[var(--border)] pb-4">
                <span className="font-tech text-xs text-[var(--muted-foreground)]">
                  BODY · Inter (400 / 500 / 600)
                </span>
                <p className="mt-2 text-base leading-relaxed text-[var(--muted-foreground)]">
                  Every structural border is 1px crisp slate. No heavy drop shadows, no neon
                  gradients—just calm Swiss hierarchy and verifiable on-chain trust.
                </p>
              </div>
              <div>
                <span className="font-tech text-xs text-[var(--muted-foreground)]">
                  TECHNICAL · JetBrains Mono (.font-tech tabular-nums)
                </span>
                <div className="mt-2 flex flex-wrap items-center gap-6">
                  <CryptoMetric type="amount" value="2,500.00" unit="USDT" className="text-lg" />
                  <CryptoMetric type="timer" value="03d : 14h : 22m" />
                  <CryptoMetric
                    type="txhash"
                    value="0x9f3b8c71e2a45d01b492c1189ab2e77c90e1a44f"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* 4. UI Primitives, Status Badges & Metrics */}
        <section className="space-y-6">
          <h2 className="text-xl font-semibold tracking-tight">
            4. UI Primitives, Badges &amp; Crypto Metrics
          </h2>
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Buttons &amp; Inputs</CardTitle>
                <CardDescription>1px borders, sharp radius (0.375rem), zero drop shadows.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="flex flex-wrap gap-3">
                  <Button variant="default">Primary Emerald</Button>
                  <Button variant="contrast">Contrast Action</Button>
                  <Button variant="outline">Outline</Button>
                  <Button variant="ghost">Ghost</Button>
                </div>
                <div className="space-y-2">
                  <Input placeholder="Enter USDT prize amount or 0x wallet..." />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Status Badges &amp; Metrics</CardTitle>
                <CardDescription>Strict monospace status indicators.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="flex flex-wrap gap-2.5">
                  <StatusBadge variant="escrow-locked" />
                  <StatusBadge variant="verified" />
                  <StatusBadge variant="blind" />
                  <StatusBadge variant="ready-made" />
                </div>
                <div className="flex flex-wrap items-center gap-5 border-t border-[var(--border)] pt-4">
                  <CryptoMetric type="amount" value="1,250" unit="USDT" />
                  <CryptoMetric type="timer" value="48h 12m" />
                  <CryptoMetric
                    type="txhash"
                    value="0xabc1234567890def1234567890abcdef12345678"
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* 5. Sample Cards */}
        <section className="space-y-6">
          <h2 className="text-xl font-semibold tracking-tight">
            5. Quiet Architecture Sample Cards
          </h2>
          <div className="grid gap-6 md:grid-cols-2">
            {/* Sample Contest Card */}
            <Card className="flex flex-col justify-between">
              <CardHeader className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <StatusBadge variant="escrow-locked" label="TRON TRC-20" />
                  <StatusBadge variant="blind" />
                </div>
                <CardTitle>Sociner Genesis Brand &amp; Mascot Bounty</CardTitle>
                <CardDescription>
                  Split-pool 70/20/10% payout with private R2 source protection.
                </CardDescription>
              </CardHeader>
              <CardFooter className="justify-between border-t border-[var(--border)] pt-4">
                <CryptoMetric type="amount" value="1,500" unit="USDT" className="text-base" />
                <CryptoMetric type="timer" value="28 entries · 5d left" />
              </CardFooter>
            </Card>

            {/* Sample Social Feed Card */}
            <Card className="flex flex-col justify-between">
              <CardHeader className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-tech text-xs font-medium text-[#10B981]">
                    @studio_kael
                  </span>
                  <StatusBadge variant="verified" />
                </div>
                <CardTitle>ZK-Vault Geometric Identity</CardTitle>
                <CardDescription>
                  Zero-waste non-winning concept now available for instant commercial IP transfer.
                </CardDescription>
              </CardHeader>
              <CardFooter className="justify-between border-t border-[var(--border)] pt-4 text-xs text-[var(--muted-foreground)]">
                <span className="font-tech inline-flex items-center gap-1.5">
                  <Heart className="h-3.5 w-3.5" /> 342
                </span>
                <span className="font-tech inline-flex items-center gap-1.5">
                  <Lock className="h-3.5 w-3.5" /> 180 USDT
                </span>
              </CardFooter>
            </Card>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
