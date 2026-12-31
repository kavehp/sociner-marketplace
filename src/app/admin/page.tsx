import Link from "next/link";
import { Palette, Blocks, Cpu, ShieldAlert, ArrowRight, Users, Trophy, Coins, Sparkles } from "lucide-react";
import { getPlatformConfig } from "@/modules/config-engine/loader";

export default async function AdminOverviewPage() {
  const config = await getPlatformConfig();

  const cards = [
    {
      title: "Users Control",
      desc: "View all registered users, manage roles, verification badges, bans & impersonation.",
      href: "/admin/users",
      icon: Users,
    },
    {
      title: "Contests Control",
      desc: "Inspect all contests, override lifecycle statuses, and toggle Blind Mode.",
      href: "/admin/contests",
      icon: Trophy,
    },
    {
      title: "Live Appearance & Menus",
      desc: `Active Preset: ${config.tokens.name} (${config.tokens.cardStyle} cards, ${config.tokens.borderRadius} radius)`,
      href: "/admin/appearance",
      icon: Palette,
    },
    {
      title: "Visual Page Studio",
      desc: "Drag-and-drop Puck builder for /, /p/[slug], and custom landing pages.",
      href: "/admin/studio",
      icon: Blocks,
    },
    {
      title: "Engine, Categories & Crypto",
      desc: `${config.categories.length} categories, ${config.networks.length} crypto networks, ${config.flags.length} feature flags.`,
      href: "/admin/engine",
      icon: Cpu,
    },
    {
      title: "Escrow & Finance",
      desc: "Monitor crypto transactions, explorer links & one-click dispute resolution.",
      href: "/admin/finance",
      icon: Coins,
    },
    {
      title: "God-Mode Operations",
      desc: "RBAC Matrix, Telegram Webhook Alerts, Wallet Blacklist, Audit Logs, Cache Purge.",
      href: "/admin/ops",
      icon: ShieldAlert,
    },
    {
      title: "Design System Showcase",
      desc: "Verify Eclipse Node logos, Quiet Obsidian & Gallery White tokens, and UI primitives.",
      href: "/design-system",
      icon: Sparkles,
    },
  ];

  return (
    <div className="max-w-5xl space-y-8">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Super Admin Control Center</h1>
        <p className="mt-2 text-sm text-[#A1A1AA]">
          Every change here is persisted to PostgreSQL, logged to <code>audit_logs</code>, and
          propagated globally in milliseconds via <code>revalidateTag</code>.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {cards.map((c) => (
          <Link
            key={c.href}
            href={c.href}
            className="group rounded-md border border-[#27272A] bg-[#111114] p-6 transition-colors hover:border-[#3F3F46]"
          >
            <div className="flex items-center justify-between">
              <c.icon className="h-5 w-5 text-[#10B981]" />
              <ArrowRight className="h-4 w-4 text-zinc-500 transition group-hover:translate-x-1 group-hover:text-white" />
            </div>
            <h2 className="mt-4 text-lg font-semibold text-white">{c.title}</h2>
            <p className="mt-1.5 text-sm text-[#A1A1AA]">{c.desc}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
