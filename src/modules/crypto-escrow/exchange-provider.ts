import crypto from "crypto";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { contests, cryptoTransactions } from "@/db/schema";

export interface ExchangeDepositPayload {
  contestId: string;
  userId?: string;
  chainId: number;
  tokenSymbol: string;
  amount: string;
  txHash: string;
  externalReferenceId: string;
}

export class ExchangeDepositProvider {
  private readonly secret: string;

  constructor(secret = process.env.EXCHANGE_WEBHOOK_SECRET ?? "") {
    this.secret = secret;
  }

  verifyHmacSignature(rawBody: string, signatureHeader: string | null): boolean {
    if (!this.secret || !signatureHeader) return false;
    const expected = crypto
      .createHmac("sha256", this.secret)
      .update(rawBody)
      .digest("hex");

    const a = Buffer.from(expected, "utf8");
    const b = Buffer.from(signatureHeader, "utf8");
    if (a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
  }

  /**
   * Idempotently records an Exchange crypto deposit and locks contest funds.
   * Enforces UNIQUE(tx_hash) to prevent replay attacks.
   */
  async processDepositWebhook(payload: ExchangeDepositPayload) {
    if (!db) {
      return { ok: false, status: 503, error: "DATABASE_URL not configured" };
    }

    // 1. Replay-attack check
    const [existing] = await db
      .select()
      .from(cryptoTransactions)
      .where(eq(cryptoTransactions.txHash, payload.txHash))
      .limit(1);

    if (existing) {
      return { ok: false, status: 409, error: "Duplicate tx_hash (replay blocked)" };
    }

    // 2. Insert confirmed transaction (UNIQUE(tx_hash) also enforced at DB level)
    await db.insert(cryptoTransactions).values({
      contestId: payload.contestId,
      userId: payload.userId ?? null,
      txType: "CONTEST_DEPOSIT",
      escrowMethod: "EXCHANGE_DEPOSIT",
      chainId: payload.chainId,
      tokenSymbol: payload.tokenSymbol,
      amount: payload.amount,
      txHash: payload.txHash,
      externalReferenceId: payload.externalReferenceId,
      status: "CONFIRMED",
    });

    // 3. Lock contest funds in platform escrow (PENDING_ESCROW -> ACTIVE)
    await db
      .update(contests)
      .set({
        status: "ACTIVE",
        escrowMethod: "EXCHANGE_DEPOSIT",
        updatedAt: new Date(),
      })
      .where(eq(contests.id, payload.contestId));

    return { ok: true, status: 200 };
  }
}
