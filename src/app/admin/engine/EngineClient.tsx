"use client";

import { useState, useTransition } from "react";
import {
  upsertCategoryAction,
  savePlatformRulesAction,
  upsertCryptoNetworkAction,
  updateFeatureFlagAction,
} from "@/modules/admin-control/actions";

export function EngineClient({
  initialRules,
  initialCategories,
  initialNetworks,
  initialFlags,
}: {
  initialRules: {
    tieredCommissions: Array<{ minPrizeUsd: number; maxPrizeUsd: number | null; feePercent: number }>;
    splitPoolDefaults: { firstPlacePercent: number; secondPlacePercent: number; thirdPlacePercent: number };
    autoEscrowTimeoutHours: number;
    watermarkConfig: { enabled: boolean; text: string; opacity: number; tile: boolean };
    maintenanceMode: boolean;
    maintenanceMessage: string;
  };
  initialCategories: Array<{
    id: string;
    slug: string;
    name: string;
    minPrizeUsd: string;
    allowedExtensions: string[];
    isActive: boolean;
  }>;
  initialNetworks: Array<{
    chainId: number;
    name: string;
    tokenSymbol: string;
    tokenAddress: string;
    escrowContractAddress: string;
    treasuryWallet: string;
    rpcUrl: string;
    explorerUrl: string;
    isActive: boolean;
  }>;
  initialFlags: Array<{ key: string; description: string; status: string }>;
}) {
  const [rules, setRules] = useState(initialRules);
  const [catSlug, setCatSlug] = useState("");
  const [catName, setCatName] = useState("");
  const [catMinPrize, setCatMinPrize] = useState("100.00");
  const [catExts, setCatExts] = useState(".png, .svg, .fig, .ai");
  const [netChainId, setNetChainId] = useState(728126428);
  const [netName, setNetName] = useState("TRON (TRC-20)");
  const [netSymbol, setNetSymbol] = useState("USDT");
  const [netTreasury, setNetTreasury] = useState("0x0000000000000000000000000000000000000000");
  const [flagKey, setFlagKey] = useState("social_polls");
  const [flagStatus, setFlagStatus] = useState<"OFF" | "ADMIN_ONLY" | "BETA" | "PUBLIC">("PUBLIC");
  const [msg, setMsg] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  return (
    <div className="max-w-5xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Engine, Categories, Economics & Feature Flags</h1>
        <p className="text-sm text-zinc-400">
          Runtime business rules, dynamic brief schemas, L2 crypto networks, and maintenance mode.
        </p>
      </div>

      {msg && (
        <div className="rounded-lg border border-indigo-500/40 bg-indigo-500/10 px-4 py-3 text-sm text-indigo-200">
          {msg}
        </div>
      )}

      {/* Maintenance Mode & Economics */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-400">
            Platform Economics & Maintenance Mode
          </h2>
          <button
            disabled={isPending}
            onClick={() =>
              startTransition(async () => {
                const res = await savePlatformRulesAction(rules);
                setMsg(res.ok ? "Platform rules saved & revalidated!" : res.error ?? "Error");
              })
            }
            className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
          >
            Save Rules
          </button>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <label className="block text-xs text-zinc-400 mb-1">1st Place Split (%)</label>
            <input
              type="number"
              value={rules.splitPoolDefaults.firstPlacePercent}
              onChange={(e) =>
                setRules({
                  ...rules,
                  splitPoolDefaults: {
                    ...rules.splitPoolDefaults,
                    firstPlacePercent: Number(e.target.value),
                  },
                })
              }
              className="w-full rounded border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs text-zinc-400 mb-1">Auto-Escrow Timeout (hrs)</label>
            <input
              type="number"
              value={rules.autoEscrowTimeoutHours}
              onChange={(e) =>
                setRules({ ...rules, autoEscrowTimeoutHours: Number(e.target.value) })
              }
              className="w-full rounded border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs text-zinc-400 mb-1">Watermark Text</label>
            <input
              type="text"
              value={rules.watermarkConfig.text}
              onChange={(e) =>
                setRules({
                  ...rules,
                  watermarkConfig: { ...rules.watermarkConfig, text: e.target.value },
                })
              }
              className="w-full rounded border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="flex items-center gap-3 pt-2">
          <input
            id="maint-toggle"
            type="checkbox"
            checked={rules.maintenanceMode}
            onChange={(e) => setRules({ ...rules, maintenanceMode: e.target.checked })}
            className="h-4 w-4"
          />
          <label htmlFor="maint-toggle" className="text-sm font-medium text-amber-300">
            Enable Global Maintenance Mode (Super Admin bypasses automatically)
          </label>
        </div>
      </div>

      {/* Dynamic Categories */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-6 space-y-4">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-400">
          Dynamic Categories ({initialCategories.length})
        </h2>
        <div className="grid gap-3 md:grid-cols-4">
          <input
            value={catSlug}
            onChange={(e) => setCatSlug(e.target.value)}
            placeholder="slug (e.g. brand-identity)"
            className="rounded border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm"
          />
          <input
            value={catName}
            onChange={(e) => setCatName(e.target.value)}
            placeholder="Name"
            className="rounded border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm"
          />
          <input
            value={catMinPrize}
            onChange={(e) => setCatMinPrize(e.target.value)}
            placeholder="Min Prize USD"
            className="rounded border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm"
          />
          <button
            disabled={isPending}
            onClick={() =>
              startTransition(async () => {
                const res = await upsertCategoryAction({
                  slug: catSlug,
                  name: catName,
                  description: "",
                  iconName: "Palette",
                  minPrizeUsd: catMinPrize,
                  allowedExtensions: catExts.split(",").map((s) => s.trim()),
                  briefJsonSchema: {},
                  isActive: true,
                });
                setMsg(res.ok ? "Category saved!" : res.error ?? "Error");
              })
            }
            className="rounded bg-zinc-800 px-4 py-2 text-xs font-semibold hover:bg-zinc-700"
          >
            + Add / Update Category
          </button>
        </div>
      </div>

      {/* Crypto Networks */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-6 space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-400">
              Crypto Currencies &amp; Networks Registry ({initialNetworks.length})
            </h2>
            <p className="text-xs text-zinc-500 mt-1">
              Primary currency: <strong className="text-emerald-400">USDT</strong> · Supported: USDT, ETH, BTC, TRON, BNB, USDC, SOL
            </p>
          </div>
        </div>

        {initialNetworks.length > 0 && (
          <div className="overflow-x-auto rounded-lg border border-zinc-800">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-zinc-800 bg-zinc-950 text-zinc-400 uppercase">
                <tr>
                  <th className="px-3 py-2.5">Network</th>
                  <th className="px-3 py-2.5">Token</th>
                  <th className="px-3 py-2.5">Chain ID</th>
                  <th className="px-3 py-2.5">Treasury Wallet</th>
                  <th className="px-3 py-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800">
                {initialNetworks.map((net) => (
                  <tr key={net.chainId}>
                    <td className="px-3 py-2.5 font-medium text-white">{net.name}</td>
                    <td className="px-3 py-2.5 font-mono font-bold text-cyan-300">{net.tokenSymbol}</td>
                    <td className="px-3 py-2.5 font-mono text-zinc-400">{net.chainId}</td>
                    <td className="px-3 py-2.5 font-mono text-zinc-400 truncate max-w-[180px]">
                      {net.treasuryWallet}
                    </td>
                    <td className="px-3 py-2.5">
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() =>
                          startTransition(async () => {
                            const res = await upsertCryptoNetworkAction({
                              ...net,
                              isActive: !net.isActive,
                            });
                            setMsg(
                              res.ok
                                ? `${net.name} (${net.tokenSymbol}) is now ${!net.isActive ? "ACTIVE" : "PAUSED"}`
                                : res.error ?? "Error"
                            );
                          })
                        }
                        className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                          net.isActive
                            ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                            : "bg-zinc-800 text-zinc-400 border border-zinc-700"
                        }`}
                      >
                        {net.isActive ? "ACTIVE" : "PAUSED"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="grid gap-3 md:grid-cols-5 pt-2">
          <input
            type="number"
            value={netChainId}
            onChange={(e) => setNetChainId(Number(e.target.value))}
            placeholder="Chain ID"
            className="rounded border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm"
          />
          <input
            value={netName}
            onChange={(e) => setNetName(e.target.value)}
            placeholder="Network Name"
            className="rounded border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm"
          />
          <input
            value={netSymbol}
            onChange={(e) => setNetSymbol(e.target.value)}
            placeholder="Token (USDT, ETH...)"
            className="rounded border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm"
          />
          <input
            value={netTreasury}
            onChange={(e) => setNetTreasury(e.target.value)}
            placeholder="Treasury Wallet"
            className="rounded border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm font-mono"
          />
          <button
            disabled={isPending}
            onClick={() =>
              startTransition(async () => {
                const res = await upsertCryptoNetworkAction({
                  chainId: netChainId,
                  name: netName,
                  tokenSymbol: netSymbol,
                  tokenAddress: "0x0000000000000000000000000000000000000000",
                  escrowContractAddress: "0x0000000000000000000000000000000000000000",
                  treasuryWallet: netTreasury,
                  rpcUrl: "https://mainnet.base.org",
                  explorerUrl: "https://basescan.org",
                  isActive: true,
                });
                setMsg(res.ok ? "Crypto network saved!" : res.error ?? "Error");
              })
            }
            className="rounded bg-zinc-800 px-4 py-2 text-xs font-semibold hover:bg-zinc-700"
          >
            + Add / Update Network
          </button>
        </div>
      </div>

      {/* Feature Flags */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-6 space-y-4">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-400">
          Feature Flags ({initialFlags.length})
        </h2>
        <div className="grid gap-3 md:grid-cols-3">
          <input
            value={flagKey}
            onChange={(e) => setFlagKey(e.target.value)}
            placeholder="feature_key"
            className="rounded border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm font-mono"
          />
          <select
            value={flagStatus}
            onChange={(e) =>
              setFlagStatus(e.target.value as "OFF" | "ADMIN_ONLY" | "BETA" | "PUBLIC")
            }
            className="rounded border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm"
          >
            <option value="OFF">OFF</option>
            <option value="ADMIN_ONLY">ADMIN_ONLY</option>
            <option value="BETA">BETA</option>
            <option value="PUBLIC">PUBLIC</option>
          </select>
          <button
            disabled={isPending}
            onClick={() =>
              startTransition(async () => {
                const res = await updateFeatureFlagAction({
                  key: flagKey,
                  status: flagStatus,
                });
                setMsg(res.ok ? `Flag ${flagKey} -> ${flagStatus}` : res.error ?? "Error");
              })
            }
            className="rounded bg-zinc-800 px-4 py-2 text-xs font-semibold hover:bg-zinc-700"
          >
            Update Flag
          </button>
        </div>
      </div>
    </div>
  );
}
