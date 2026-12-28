import { Suspense } from "react";
import { desc } from "drizzle-orm";
import { db } from "@/db";
import { cryptoTransactions } from "@/db/schema";
import { FinanceClient, type FinanceTxRow } from "./FinanceClient";

async function FinanceContent() {
  let txs: FinanceTxRow[] = [
    {
      id: "demo-tx-1",
      contestId: "00000000-0000-0000-0000-000000000001",
      txType: "CONTEST_DEPOSIT",
      escrowMethod: "L2_SMART_CONTRACT",
      chainId: 728126428,
      tokenSymbol: "USDT",
      amount: "2500.00",
      txHash: "0xabc1234567890def1234567890abcdef1234567890abcdef1234567890abcdef",
      status: "CONFIRMED",
      escrowState: "LOCKED",
      createdAt: "2026-12-27T12:00:00.000Z",
    },
    {
      id: "demo-tx-2",
      contestId: "00000000-0000-0000-0000-000000000002",
      txType: "CONTEST_DEPOSIT",
      escrowMethod: "EXCHANGE_DEPOSIT",
      chainId: 137,
      tokenSymbol: "USDT",
      amount: "1200.00",
      txHash: "0xdef9876543210fed9876543210fedcba9876543210fedcba9876543210fedcba",
      status: "CONFIRMED",
      escrowState: "DISPUTED",
      createdAt: "2026-12-27T11:30:00.000Z",
    },
  ];

  if (db) {
    try {
      const rows = await db
        .select()
        .from(cryptoTransactions)
        .orderBy(desc(cryptoTransactions.createdAt))
        .limit(50);
      if (rows.length > 0) {
        txs = rows.map((r) => ({
          id: r.id,
          contestId: r.contestId,
          txType: r.txType,
          escrowMethod: r.escrowMethod,
          chainId: r.chainId,
          tokenSymbol: r.tokenSymbol,
          amount: r.amount,
          txHash: r.txHash,
          status: r.status,
          escrowState: r.status === "CONFIRMED" ? "LOCKED" : "UNFUNDED",
          createdAt: r.createdAt.toISOString(),
        }));
      }
    } catch {
      // fallback to demo rows
    }
  }

  return <FinanceClient initialTxs={txs} />;
}

export default function AdminFinancePage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-zinc-400">Loading Escrow & Finance...</div>}>
      <FinanceContent />
    </Suspense>
  );
}
