import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { EyeOff, Lock, Trophy, ArrowLeft, ShieldCheck } from "lucide-react";
import { db } from "@/db";
import { contests } from "@/db/schema";
import { getAdminSession } from "@/modules/admin-control/auth";
import { getContestSubmissions } from "@/modules/contests/queries";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export const dynamic = "force-dynamic";

export default async function ContestDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (!db) notFound();

  const [contest] = await db
    .select()
    .from(contests)
    .where(eq(contests.slug, slug))
    .limit(1);

  if (!contest) notFound();

  const session = await getAdminSession();
  const isSuperAdmin = session.role === "SUPER_ADMIN";
  const visibleSubmissions = isSuperAdmin
    ? await getContestSubmissions(contest.id, contest.clientId)
    : await getContestSubmissions(contest.id, session.userId || null);

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <main className="flex-1 mx-auto w-full max-w-6xl px-4 sm:px-6 py-10 space-y-8">
        <Link
          href="/contests"
          className="inline-flex items-center gap-1.5 text-xs opacity-75 hover:opacity-100"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Contests
        </Link>

        <section
          className="border p-6 sm:p-8 space-y-4"
          style={{
            backgroundColor: "var(--card)",
            borderColor: "var(--border)",
            borderRadius: "var(--radius)",
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span
                  className="rounded-full border px-2.5 py-0.5 font-semibold"
                  style={{ borderColor: "var(--accent)", color: "var(--accent)" }}
                >
                  {contest.status}
                </span>
                {contest.isBlind && (
                  <span className="inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 opacity-80" style={{ borderColor: "var(--border)" }}>
                    <EyeOff className="h-3 w-3" /> Blind Contest
                  </span>
                )}
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold">{contest.title}</h1>
            </div>

            <div className="text-left sm:text-right">
              <div className="inline-flex items-center gap-1.5 text-2xl font-extrabold" style={{ color: "var(--accent)" }}>
                <Trophy className="h-6 w-6" />
                {Number(contest.prizePoolAmount).toLocaleString()} {contest.tokenSymbol}
              </div>
              <div className="mt-1 text-xs opacity-70">
                Split: {contest.splitPoolConfig.firstPlacePercent}/
                {contest.splitPoolConfig.secondPlacePercent}/
                {contest.splitPoolConfig.thirdPlacePercent}%
              </div>
            </div>
          </div>
        </section>

        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold">
              Submissions ({visibleSubmissions.length})
            </h2>
            {contest.isBlind && !isSuperAdmin && contest.status !== "COMPLETED" && (
              <span className="inline-flex items-center gap-1.5 text-xs opacity-75">
                <ShieldCheck className="h-4 w-4" style={{ color: "var(--accent)" }} />
                Blind Mode active: only your own entries are visible until contest ends.
              </span>
            )}
          </div>

          {visibleSubmissions.length === 0 ? (
            <div
              className="border p-8 text-center text-sm opacity-75"
              style={{ borderColor: "var(--border)", borderRadius: "var(--radius)" }}
            >
              {contest.isBlind
                ? "Submissions are hidden in Blind Mode. Sign in as the contest host, designer, or Super Admin to view entries."
                : "No submissions uploaded yet."}
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-3">
              {visibleSubmissions.map((sub) => (
                <article
                  key={sub.id}
                  className="overflow-hidden border"
                  style={{
                    backgroundColor: "var(--card)",
                    borderColor: "var(--border)",
                    borderRadius: "var(--radius)",
                  }}
                >
                  <div className="aspect-[4/3] w-full bg-zinc-900 overflow-hidden">
                    <img
                      src={sub.publicPreviewKey}
                      alt={sub.title}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="p-4 space-y-2">
                    <div className="flex items-center justify-between text-xs opacity-70">
                      <span>{sub.status}</span>
                      <span className="inline-flex items-center gap-1">
                        <Lock className="h-3 w-3" /> Watermarked
                      </span>
                    </div>
                    <h3 className="font-semibold">{sub.title}</h3>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
