"use client";

import { useState, useTransition } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, EyeOff, Sparkles } from "lucide-react";
import { createContestAction } from "@/modules/contests/actions";

export function ContestWizardClient({
  categories,
  defaultSplit,
}: {
  categories: Array<{ id: string; name: string; minPrizeUsd: string }>;
  defaultSplit: {
    firstPlacePercent: number;
    secondPlacePercent: number;
    thirdPlacePercent: number;
  };
}) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [title, setTitle] = useState("");
  const [categoryId, setCategoryId] = useState(
    categories[0]?.id ?? "00000000-0000-0000-0000-000000000001"
  );
  const [minimalVsComplex, setMinimalVsComplex] = useState(35);
  const [playfulVsSerious, setPlayfulVsSerious] = useState(65);
  const [palette, setPalette] = useState(["#6366f1", "#22d3ee", "#09090b"]);
  const [notes, setNotes] = useState("");

  const [prizePoolAmount, setPrizePoolAmount] = useState("500");
  const [tokenSymbol, setTokenSymbol] = useState("USDT");
  const [chainId, setChainId] = useState(728126428);
  const [splitPool, setSplitPool] = useState(defaultSplit);
  const [isBlind, setIsBlind] = useState(false);

  const [resultMsg, setResultMsg] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleCreate = () => {
    startTransition(async () => {
      const res = await createContestAction({
        title: title || "Untitled Design Contest",
        categoryId,
        briefData: {
          minimalVsComplex,
          playfulVsSerious,
          colorPalette: palette,
          notes,
        },
        prizePoolAmount,
        tokenSymbol,
        chainId,
        isBlind,
        splitPoolConfig: splitPool,
      });
      if (res.ok) {
        setResultMsg(`Contest created (${res.slug})! Ready for Crypto Escrow Funding.`);
      }
    });
  };

  return (
    <div className="mx-auto max-w-3xl px-6 py-12 space-y-8">
      <div>
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider opacity-70">
          <Sparkles className="h-3.5 w-3.5" /> 3-Step Visual Brief Wizard
        </span>
        <h1 className="mt-2 text-3xl font-bold">Launch a Crypto Design Contest</h1>
      </div>

      {/* Stepper */}
      <div className="grid grid-cols-3 gap-3 text-xs font-semibold">
        {[
          { num: 1, label: "1. Category & Visual Style" },
          { num: 2, label: "2. Prize & Blind Mode" },
          { num: 3, label: "3. Review & Fund" },
        ].map((s) => (
          <div
            key={s.num}
            className="border px-4 py-2.5 text-center"
            style={{
              borderColor: step === s.num ? "var(--primary)" : "var(--border)",
              backgroundColor: step === s.num ? "var(--card)" : "transparent",
              borderRadius: "var(--radius)",
            }}
          >
            {s.label}
          </div>
        ))}
      </div>

      {resultMsg && (
        <div
          className="flex items-center gap-2 border p-4 text-sm"
          style={{
            borderColor: "var(--accent)",
            backgroundColor: "var(--card)",
            borderRadius: "var(--radius)",
          }}
        >
          <CheckCircle2 className="h-5 w-5" style={{ color: "var(--accent)" }} />
          {resultMsg}
        </div>
      )}

      {/* Step 1 */}
      {step === 1 && (
        <div
          className="border p-6 space-y-6"
          style={{
            backgroundColor: "var(--card)",
            borderColor: "var(--border)",
            borderRadius: "var(--radius)",
          }}
        >
          <div>
            <label className="block text-xs font-semibold uppercase opacity-70 mb-2">
              Contest Title
            </label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Next-Gen ZK Wallet Brand & UI Kit"
              className="w-full border bg-transparent px-3 py-2 text-sm"
              style={{ borderColor: "var(--border)", borderRadius: "var(--radius)" }}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase opacity-70 mb-2">
              Design Category
            </label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full border bg-zinc-950 px-3 py-2 text-sm"
              style={{ borderColor: "var(--border)", borderRadius: "var(--radius)" }}
            >
              {categories.length > 0 ? (
                categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} (Min ${c.minPrizeUsd})
                  </option>
                ))
              ) : (
                <option value="00000000-0000-0000-0000-000000000001">
                  Brand Identity & UI/UX (Min $50)
                </option>
              )}
            </select>
          </div>

          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span>Minimal</span>
                <span className="font-mono">{minimalVsComplex}%</span>
                <span>Complex</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={minimalVsComplex}
                onChange={(e) => setMinimalVsComplex(Number(e.target.value))}
                className="w-full"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span>Playful</span>
                <span className="font-mono">{playfulVsSerious}%</span>
                <span>Serious</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={playfulVsSerious}
                onChange={(e) => setPlayfulVsSerious(Number(e.target.value))}
                className="w-full"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase opacity-70 mb-2">
              Brand Color Palette
            </label>
            <div className="flex gap-3">
              {palette.map((color, idx) => (
                <input
                  key={idx}
                  type="color"
                  value={color}
                  onChange={(e) => {
                    const next = [...palette];
                    next[idx] = e.target.value;
                    setPalette(next);
                  }}
                  className="h-10 w-14 cursor-pointer rounded border bg-transparent"
                  style={{ borderColor: "var(--border)" }}
                />
              ))}
            </div>
          </div>

          <div className="flex justify-end">
            <button
              onClick={() => setStep(2)}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold"
              style={{
                backgroundColor: "var(--primary)",
                color: "var(--primary-foreground)",
                borderRadius: "var(--radius)",
              }}
            >
              Next: Prize & Blind Mode <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Step 2 */}
      {step === 2 && (
        <div
          className="border p-6 space-y-6"
          style={{
            backgroundColor: "var(--card)",
            borderColor: "var(--border)",
            borderRadius: "var(--radius)",
          }}
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold uppercase opacity-70 mb-2">
                Total Prize Pool ({tokenSymbol})
              </label>
              <input
                type="number"
                value={prizePoolAmount}
                onChange={(e) => setPrizePoolAmount(e.target.value)}
                className="w-full border bg-transparent px-3 py-2 text-sm font-mono"
                style={{ borderColor: "var(--border)", borderRadius: "var(--radius)" }}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase opacity-70 mb-2">
                Crypto Currency &amp; Network
              </label>
              <select
                value={`${tokenSymbol}:${chainId}`}
                onChange={(e) => {
                  const [sym, cid] = e.target.value.split(":");
                  setTokenSymbol(sym);
                  setChainId(Number(cid));
                }}
                className="w-full border bg-zinc-950 px-3 py-2 text-sm"
                style={{ borderColor: "var(--border)", borderRadius: "var(--radius)" }}
              >
                <option value="USDT:728126428">USDT (TRC-20 Primary)</option>
                <option value="USDT:56">USDT (BEP-20 / BNB Chain)</option>
                <option value="USDT:1">USDT (ERC-20 / Ethereum)</option>
                <option value="ETH:1">ETH (Ethereum)</option>
                <option value="BNB:56">BNB (BNB Smart Chain)</option>
                <option value="BTC:0">BTC (Bitcoin)</option>
                <option value="TRX:728126428">TRX (TRON)</option>
                <option value="USDC:8453">USDC (Base L2)</option>
                <option value="SOL:101">SOL (Solana)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-xs opacity-70 mb-1">1st Place (%)</label>
              <input
                type="number"
                value={splitPool.firstPlacePercent}
                onChange={(e) =>
                  setSplitPool({ ...splitPool, firstPlacePercent: Number(e.target.value) })
                }
                className="w-full border bg-transparent px-3 py-2 text-sm"
                style={{ borderColor: "var(--border)", borderRadius: "var(--radius)" }}
              />
            </div>
            <div>
              <label className="block text-xs opacity-70 mb-1">2nd Place (%)</label>
              <input
                type="number"
                value={splitPool.secondPlacePercent}
                onChange={(e) =>
                  setSplitPool({ ...splitPool, secondPlacePercent: Number(e.target.value) })
                }
                className="w-full border bg-transparent px-3 py-2 text-sm"
                style={{ borderColor: "var(--border)", borderRadius: "var(--radius)" }}
              />
            </div>
            <div>
              <label className="block text-xs opacity-70 mb-1">3rd Place (%)</label>
              <input
                type="number"
                value={splitPool.thirdPlacePercent}
                onChange={(e) =>
                  setSplitPool({ ...splitPool, thirdPlacePercent: Number(e.target.value) })
                }
                className="w-full border bg-transparent px-3 py-2 text-sm"
                style={{ borderColor: "var(--border)", borderRadius: "var(--radius)" }}
              />
            </div>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <input
              id="blind-toggle"
              type="checkbox"
              checked={isBlind}
              onChange={(e) => setIsBlind(e.target.checked)}
              className="h-4 w-4"
            />
            <label htmlFor="blind-toggle" className="flex items-center gap-2 text-sm font-medium">
              <EyeOff className="h-4 w-4" />
              Enable Blind Contest (Hide other designers&apos; entries until contest ends)
            </label>
          </div>

          <div className="flex justify-between">
            <button
              onClick={() => setStep(1)}
              className="inline-flex items-center gap-2 border px-4 py-2 text-sm"
              style={{ borderColor: "var(--border)", borderRadius: "var(--radius)" }}
            >
              <ArrowLeft className="h-4 w-4" /> Back
            </button>
            <button
              onClick={() => setStep(3)}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold"
              style={{
                backgroundColor: "var(--primary)",
                color: "var(--primary-foreground)",
                borderRadius: "var(--radius)",
              }}
            >
              Review & Fund <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Step 3 */}
      {step === 3 && (
        <div
          className="border p-6 space-y-6"
          style={{
            backgroundColor: "var(--card)",
            borderColor: "var(--border)",
            borderRadius: "var(--radius)",
          }}
        >
          <h2 className="text-xl font-bold">Review Contest Brief</h2>
          <div className="space-y-2 text-sm opacity-85">
            <div>
              <strong>Title:</strong> {title || "Untitled Design Contest"}
            </div>
            <div>
              <strong>Prize Pool:</strong> {prizePoolAmount} {tokenSymbol} (Split:{" "}
              {splitPool.firstPlacePercent}/{splitPool.secondPlacePercent}/
              {splitPool.thirdPlacePercent}%)
            </div>
            <div>
              <strong>Blind Mode:</strong> {isBlind ? "Enabled (Private Entries)" : "Public"}
            </div>
            <div>
              <strong>Style:</strong> Minimal/Complex {minimalVsComplex}% · Playful/Serious{" "}
              {playfulVsSerious}%
            </div>
          </div>

          <div className="flex justify-between pt-4">
            <button
              onClick={() => setStep(2)}
              className="inline-flex items-center gap-2 border px-4 py-2 text-sm"
              style={{ borderColor: "var(--border)", borderRadius: "var(--radius)" }}
            >
              <ArrowLeft className="h-4 w-4" /> Back
            </button>
            <button
              onClick={handleCreate}
              disabled={isPending}
              className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold"
              style={{
                backgroundColor: "var(--primary)",
                color: "var(--primary-foreground)",
                borderRadius: "var(--radius)",
              }}
            >
              {isPending ? "Creating..." : "Proceed to Crypto Funding"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
