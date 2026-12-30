"use server";

import { createPublicClient, http, type Hex } from "viem";
import { mainnet, bsc, base, polygon, arbitrum } from "wagmi/chains";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { contests, cryptoTransactions, walletBlacklist } from "@/db/schema";
import { requirePermission } from "@/modules/admin-control/auth";
import { writeAuditLog } from "@/modules/admin-control/audit";

const CHAIN_MAP = {
  [mainnet.id]: mainnet,
  [bsc.id]: bsc,
  [base.id]: base,
  [polygon.id]: polygon,
  [arbitrum.id]: arbitrum,
} as const;

/**
 * Server-side RPC receipt verification.
 * Checks on-chain success AND walletBlacklist before locking contest funds.
 */
export async function verifyOnChainDepositAction(input: {
  contestId: string;
  chainId: number;
  txHash: Hex;
  amount: string;
  tokenSymbol: string;
}) {
  const chain = CHAIN_MAP[input.chainId as keyof typeof CHAIN_MAP];
  if (!chain) {
    return { ok: false, error: `Unsupported EVM chainId: ${input.chainId}` };
  }

  const publicClient = createPublicClient({
    chain,
    transport: http(),
  });

  const receipt = await publicClient
    .getTransactionReceipt({ hash: input.txHash })
    .catch(() => null);

  if (!receipt || receipt.status !== "success") {
    return {
      ok: false,
      error: "Transaction not confirmed on-chain or reverted.",
    };
  }

  if (!db) {
    return { ok: true, verified: true, mock: true };
  }

  // Check wallet blacklist
  const [blacklisted] = await db
    .select()
    .from(walletBlacklist)
    .where(eq(walletBlacklist.walletAddress, receipt.from.toLowerCase()))
    .limit(1);

  if (blacklisted) {
    return { ok: false, error: "Sender wallet is blacklisted." };
  }

  const [existing] = await db
    .select()
    .from(cryptoTransactions)
    .where(eq(cryptoTransactions.txHash, input.txHash))
    .limit(1);

  if (existing) {
    return { ok: false, error: "Transaction already processed (replay blocked)." };
  }

  await db.insert(cryptoTransactions).values({
    contestId: input.contestId,
    txType: "CONTEST_DEPOSIT",
    escrowMethod: "L2_SMART_CONTRACT",
    chainId: input.chainId,
    tokenSymbol: input.tokenSymbol,
    amount: input.amount,
    fromAddress: receipt.from,
    toAddress: receipt.to ?? null,
    blockNumber: Number(receipt.blockNumber),
    confirmations: 1,
    txHash: input.txHash,
    status: "CONFIRMED",
  });

  await db
    .update(contests)
    .set({ status: "ACTIVE", updatedAt: new Date() })
    .where(eq(contests.id, input.contestId));

  return { ok: true, verified: true };
}

/**
 * Super Admin / Arbitrator one-click Dispute Resolution.
 */
export async function resolveDisputeAction(input: {
  contestId: string;
  outcome: "RELEASE_TO_WINNER" | "REFUND_TO_CLIENT";
  recipientAddress: string;
}) {
  const session = await requirePermission("finance:resolve");

  if (db) {
    await db
      .update(contests)
      .set({
        status: input.outcome === "RELEASE_TO_WINNER" ? "COMPLETED" : "CANCELLED",
        updatedAt: new Date(),
      })
      .where(eq(contests.id, input.contestId));
  }

  await writeAuditLog({
    actorId: session.userId,
    impersonatedUserId: session.impersonatedUserId,
    action: "RESOLVE_ESCROW_DISPUTE",
    targetTable: "contests",
    targetId: input.contestId,
    afterState: {
      outcome: input.outcome,
      recipientAddress: input.recipientAddress,
    },
    ipAddress: session.ipAddress,
  });

  return { ok: true };
}
