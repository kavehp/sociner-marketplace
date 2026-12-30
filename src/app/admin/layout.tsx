import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  LayoutDashboard,
  Palette,
  Blocks,
  Cpu,
  ShieldAlert,
  ArrowLeft,
  UserCheck,
  Coins,
  Users,
  Trophy,
} from "lucide-react";

export const dynamic = "force-dynamic";
import { getAdminSession } from "@/modules/admin-control/auth";
import { stopImpersonationAction } from "@/modules/admin-control/actions";

async function ImpersonationBanner() {
  const session = await getAdminSession();
  if (session.role !== "SUPER_ADMIN" && session.role !== "ADMIN") {
    redirect("/auth");
  }
  if (!session.impersonatedUserId) return null;

  return (
    <div className="flex items-center justify-between bg-amber-500 px-6 py-2 text-xs font-bold text-zinc-950">
      <div className="flex items-center gap-2">
        <UserCheck className="h-4 w-4" />
        IMPERSONATING USER: @{session.impersonatedUsername ?? session.impersonatedUserId}
      </div>
      <form
        action={async () => {
          "use server";
          await stopImpersonationAction();
        }}
      >
        <button
          type="submit"
          className="rounded bg-zinc-950 px-3 py-1 text-xs font-semibold text-amber-400 hover:bg-zinc-900"
        >
          Exit Impersonation
        </button>
      </form>
    </div>
  );
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const navItems = [
    { href: "/admin", label: "Overview", icon: LayoutDashboard },
    { href: "/admin/users", label: "Users", icon: Users },
    { href: "/admin/contests", label: "Contests", icon: Trophy },
    { href: "/admin/appearance", label: "Appearance", icon: Palette },
    { href: "/admin/studio", label: "Visual Studio", icon: Blocks },
    { href: "/admin/engine", label: "Engine & Rules", icon: Cpu },
    { href: "/admin/finance", label: "Escrow & Finance", icon: Coins },
    { href: "/admin/ops", label: "God-Mode Ops", icon: ShieldAlert },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-zinc-950 text-zinc-100">
      <Suspense fallback={null}>
        <ImpersonationBanner />
      </Suspense>

      <div className="flex flex-1 flex-col md:flex-row">
        {/* Mobile Admin Top Bar */}
        <div className="flex md:hidden items-center justify-between border-b border-zinc-800 bg-zinc-900 px-4 py-3 overflow-x-auto gap-3">
          <span className="text-sm font-extrabold text-white shrink-0">
            SOCINER <span className="text-indigo-400">GOD</span>
          </span>
          <div className="flex items-center gap-2 text-xs">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="shrink-0 rounded bg-zinc-800 px-2.5 py-1.5 text-zinc-200 hover:bg-zinc-700"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>

        {/* Desktop Sidebar */}
        <aside className="hidden md:flex w-64 shrink-0 border-r border-zinc-800 bg-zinc-900/50 p-5 flex-col justify-between">
          <div>
            <div className="mb-8 flex items-center justify-between">
              <span className="text-lg font-extrabold tracking-tight text-white">
                SOCINER <span className="text-indigo-400">GOD-MODE</span>
              </span>
            </div>
            <nav className="space-y-1.5">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-zinc-300 transition hover:bg-zinc-800 hover:text-white"
                >
                  <item.icon className="h-4 w-4 text-indigo-400" />
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>

          <div className="border-t border-zinc-800 pt-4">
            <Link
              href="/"
              className="flex items-center gap-2 text-xs text-zinc-400 hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Live Marketplace
            </Link>
          </div>
        </aside>

        <main className="flex-1 overflow-y-auto p-8">{children}</main>
      </div>
    </div>
  );
}
