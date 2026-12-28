"use server";

import { db } from "@/db";
import { contests } from "@/db/schema";
import { getAdminSession } from "@/modules/admin-control/auth";

export async function createContestAction(input: {
  title: string;
  categoryId: string;
  briefData: {
    minimalVsComplex: number;
    playfulVsSerious: number;
    colorPalette: string[];
    notes: string;
  };
  prizePoolAmount: string;
  tokenSymbol: string;
  chainId: number;
  isBlind: boolean;
  splitPoolConfig: {
    firstPlacePercent: number;
    secondPlacePercent: number;
    thirdPlacePercent: number;
  };
}) {
  const session = await getAdminSession();
  const slug = `${input.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")}-${Date.now().toString().slice(-4)}`;

  if (!db) {
    return { ok: true, slug, mock: true };
  }

  if (!session.userId) {
    return {
      ok: false,
      error: "Please sign in at /auth before launching a funded contest.",
    };
  }

  try {
    const endsAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    const [created] = await db
      .insert(contests)
      .values({
        clientId: session.userId,
        categoryId: input.categoryId,
        title: input.title,
        slug,
        briefData: input.briefData,
        prizePoolAmount: input.prizePoolAmount,
        tokenSymbol: input.tokenSymbol,
        chainId: input.chainId,
        escrowMethod: "L2_SMART_CONTRACT",
        splitPoolConfig: input.splitPoolConfig,
        status: "PENDING_ESCROW",
        isBlind: input.isBlind,
        endsAt,
      })
      .returning();

    return { ok: true, contestId: created.id, slug: created.slug };
  } catch (err) {
    console.error("[createContestAction]", err);
    return {
      ok: false,
      error: "Could not save contest. Ensure you are signed in and category is valid.",
    };
  }
}
