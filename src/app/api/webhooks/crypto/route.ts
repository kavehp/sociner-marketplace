import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { ExchangeDepositProvider } from "@/modules/crypto-escrow/exchange-provider";

const webhookSchema = z.object({
  contestId: z.string().uuid(),
  userId: z.string().uuid().optional(),
  chainId: z.number().int().positive(),
  tokenSymbol: z.string().min(1),
  amount: z.string().min(1),
  txHash: z.string().min(10),
  externalReferenceId: z.string().min(1),
});

export async function POST(req: NextRequest) {
  const rawBody = await req.text();
  const signature = req.headers.get("x-sociner-signature");

  const provider = new ExchangeDepositProvider();
  if (!provider.verifyHmacSignature(rawBody, signature)) {
    return NextResponse.json({ error: "Invalid HMAC signature" }, { status: 401 });
  }

  let parsed: z.infer<typeof webhookSchema>;
  try {
    parsed = webhookSchema.parse(JSON.parse(rawBody));
  } catch {
    return NextResponse.json({ error: "Invalid webhook payload" }, { status: 400 });
  }

  const result = await provider.processDepositWebhook(parsed);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  return NextResponse.json({ ok: true, lockedContestId: parsed.contestId });
}
