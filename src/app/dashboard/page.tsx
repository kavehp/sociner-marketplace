import { Suspense } from "react";
import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ShieldCheck, Palette, Trophy, Sparkles, ExternalLink } from "lucide-react";
import { getAdminSession } from "@/modules/admin-control/auth";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export const dynamic = "force-dynamic";

async function DashboardContent() {
  const session = await getAdminSession();
  if (!session.userId || !session.email) {
    redirect("/auth");
  }

  const cookieStore = await cookies();
  const chosenRole = cookieStore.get("sociner_selected_role")?.value ?? "DESIGNER";
  const isSuperAdmin = session.role === "SUPER_ADMIN";
  const handle = session.email.split("@")[0].replace(/[^a-z0-9_]/gi, "_");
  const roleQuery =
    chosenRole === "CLIENT"
      ? "?role=client"
      : chosenRole === "CURATOR"
        ? "?role=curator"
        : "";

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 py-12 space-y-8">
      <div
        className="border p-6 sm:p-8 space-y-4"
        style={{
          backgroundColor: "var(--card)",
          borderColor: "var(--border)",
          borderRadius: "var(--radius)",
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider opacity-70">
              Personal Workspace &amp; PR Identity
            </span>
            <h1 className="mt-1 text-2xl font-bold">{session.email}</h1>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <span
              className="rounded-full border px-3 py-1 text-xs font-bold"
              style={{ borderColor: "var(--accent)", color: "var(--accent)" }}
            >
              {isSuperAdmin ? "SUPER_ADMIN" : chosenRole}
            </span>
            <Link
              href={`/designer/${handle}${roleQuery}`}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold"
              style={{
                backgroundColor: "var(--primary)",
                color: "var(--primary-foreground)",
                borderRadius: "var(--radius)",
              }}
            >
              View My Public Profile <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-2 text-xs opacity-75">
          <span>Preview role profiles:</span>
          <Link href="/designer/studio_kael" className="underline hover:opacity-100">
            Designer (@studio_kael)
          </Link>
          <span>·</span>
          <Link href="/designer/aura_protocol?role=client" className="underline hover:opacity-100">
            Contest Host (@aura_protocol)
          </Link>
          <span>·</span>
          <Link href="/designer/nova_curator?role=curator" className="underline hover:opacity-100">
            Curator (@nova_curator)
          </Link>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Link
          href="/contests"
          className="border p-6 space-y-2 hover:opacity-90"
          style={{
            backgroundColor: "var(--card)",
            borderColor: "var(--border)",
            borderRadius: "var(--radius)",
          }}
        >
          <Palette className="h-6 w-6" style={{ color: "var(--accent)" }} aria-hidden="true" />
          <h2 className="font-semibold">Designer Hub</h2>
          <p className="text-xs opacity-75">Browse open crypto contests &amp; submit entries.</p>
        </Link>

        <Link
          href="/contests/new"
          className="border p-6 space-y-2 hover:opacity-90"
          style={{
            backgroundColor: "var(--card)",
            borderColor: "var(--border)",
            borderRadius: "var(--radius)",
          }}
        >
          <Trophy className="h-6 w-6" style={{ color: "var(--accent)" }} aria-hidden="true" />
          <h2 className="font-semibold">Contest Host Hub</h2>
          <p className="text-xs opacity-75">Launch a new bounty &amp; fund L2 crypto escrow.</p>
        </Link>

        <Link
          href="/explore"
          className="border p-6 space-y-2 hover:opacity-90"
          style={{
            backgroundColor: "var(--card)",
            borderColor: "var(--border)",
            borderRadius: "var(--radius)",
          }}
        >
          <Sparkles className="h-6 w-6" style={{ color: "var(--accent)" }} aria-hidden="true" />
          <h2 className="font-semibold">Curator &amp; Store</h2>
          <p className="text-xs opacity-75">Explore social feed, vote in polls &amp; buy assets.</p>
        </Link>
      </div>

      {isSuperAdmin && (
        <div className="border border-indigo-500/40 bg-indigo-500/10 p-6 rounded-xl flex items-center justify-between">
          <div>
            <h2 className="font-bold text-indigo-300 flex items-center gap-2">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" /> Super Admin God-Mode Unlocked
            </h2>
            <p className="text-xs text-indigo-200/80 mt-1">
              You are signed in as the platform owner.
            </p>
          </div>
          <Link
            href="/admin"
            className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
          >
            Open /admin
          </Link>
        </div>
      )}
    </div>
  );
}

export default function DashboardPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <main className="flex-1">
        <Suspense fallback={<div className="p-12 text-center text-sm opacity-70">Loading profile...</div>}>
          <DashboardContent />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}
