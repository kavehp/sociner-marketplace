"use client";

import { useState, useTransition } from "react";
import type { DesignTokensConfig } from "@/modules/config-engine/defaults";
import {
  saveDesignTokensAction,
  saveNavigationMenuAction,
} from "@/modules/admin-control/actions";

export function AppearanceClient({
  initialTokens,
  presets,
  initialHeaderItems,
}: {
  initialTokens: DesignTokensConfig;
  presets: DesignTokensConfig[];
  initialHeaderItems: Array<{ id: string; label: string; href: string; badge?: string }>;
}) {
  const [tokens, setTokens] = useState<DesignTokensConfig>(initialTokens);
  const [headerItems, setHeaderItems] = useState(initialHeaderItems);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleSaveTokens = () => {
    startTransition(async () => {
      const res = await saveDesignTokensAction({
        name: tokens.name,
        colorPalette: tokens.colorPalette,
        typography: tokens.typography,
        borderRadius: tokens.borderRadius,
        cardStyle: tokens.cardStyle,
        gridDensity: tokens.gridDensity,
        themePreset: tokens.themePreset,
        customCss: tokens.customCss,
        activate: true,
      });
      setStatusMsg(res.ok ? "Design tokens saved & revalidated globally!" : res.error ?? "Error");
    });
  };

  const handleSaveMenu = () => {
    startTransition(async () => {
      const res = await saveNavigationMenuAction({
        location: "HEADER",
        isActive: true,
        items: headerItems,
      });
      setStatusMsg(res.ok ? "Header navigation saved & revalidated!" : res.error ?? "Error");
    });
  };

  return (
    <div className="max-w-5xl space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Live Appearance & Design Tokens</h1>
          <p className="text-sm text-zinc-400">
            Zero-flicker CSS custom properties injected into <code>&lt;html&gt;</code>.
          </p>
        </div>
        <button
          onClick={handleSaveTokens}
          disabled={isPending}
          className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
        >
          {isPending ? "Saving..." : "Save & Activate Theme"}
        </button>
      </div>

      {statusMsg && (
        <div className="rounded-lg border border-indigo-500/40 bg-indigo-500/10 px-4 py-3 text-sm text-indigo-200">
          {statusMsg}
        </div>
      )}

      {/* Theme Preset Switcher */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-6 space-y-4">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-400">
          Theme Preset
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="block text-xs text-zinc-400 mb-1">Load Preset</label>
            <select
              value={tokens.name}
              onChange={(e) => {
                const found = presets.find((p) => p.name === e.target.value);
                if (found) setTokens(found);
              }}
              className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm"
            >
              {presets.map((p) => (
                <option key={p.name} value={p.name}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs text-zinc-400 mb-1">Preset Name (Save As)</label>
            <input
              type="text"
              value={tokens.name}
              onChange={(e) => setTokens({ ...tokens, name: e.target.value })}
              className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm"
            />
          </div>
        </div>
      </div>

      {/* Color Palette */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-6 space-y-4">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-400">
          Color Palette
        </h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
          {Object.entries(tokens.colorPalette).map(([key, val]) => (
            <div key={key} className="space-y-1.5">
              <label className="block text-xs text-zinc-400 capitalize">{key}</label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={val}
                  onChange={(e) =>
                    setTokens({
                      ...tokens,
                      colorPalette: { ...tokens.colorPalette, [key]: e.target.value },
                    })
                  }
                  className="h-8 w-8 cursor-pointer rounded border border-zinc-700 bg-transparent"
                />
                <input
                  type="text"
                  value={val}
                  onChange={(e) =>
                    setTokens({
                      ...tokens,
                      colorPalette: { ...tokens.colorPalette, [key]: e.target.value },
                    })
                  }
                  className="w-full rounded border border-zinc-700 bg-zinc-950 px-2 py-1 text-xs font-mono"
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Radius, Card Style, Typography */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-6 grid gap-6 md:grid-cols-3">
        <div>
          <label className="block text-xs text-zinc-400 mb-2">
            Border Radius ({tokens.borderRadius})
          </label>
          <input
            type="range"
            min="0"
            max="24"
            value={parseFloat(tokens.borderRadius) * 16 || 12}
            onChange={(e) =>
              setTokens({ ...tokens, borderRadius: `${Number(e.target.value) / 16}rem` })
            }
            className="w-full"
          />
        </div>
        <div>
          <label className="block text-xs text-zinc-400 mb-2">Card Style</label>
          <select
            value={tokens.cardStyle}
            onChange={(e) => setTokens({ ...tokens, cardStyle: e.target.value })}
            className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm"
          >
            <option value="flat">Flat</option>
            <option value="bordered">Bordered</option>
            <option value="glass">Glass</option>
            <option value="elevated">Elevated</option>
          </select>
        </div>
        <div>
          <label className="block text-xs text-zinc-400 mb-2">Typography (Sans)</label>
          <select
            value={tokens.typography.fontSans}
            onChange={(e) =>
              setTokens({
                ...tokens,
                typography: { ...tokens.typography, fontSans: e.target.value },
              })
            }
            className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm"
          >
            <option value="var(--font-geist-sans), system-ui, sans-serif">Geist Sans</option>
            <option value="Inter, system-ui, sans-serif">Inter</option>
            <option value="Space Grotesk, system-ui, sans-serif">Space Grotesk</option>
          </select>
        </div>
      </div>

      {/* Header Menu Builder */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-400">
            Header Navigation Builder
          </h2>
          <div className="flex gap-2">
            <button
              onClick={() =>
                setHeaderItems([
                  ...headerItems,
                  { id: `nav-${Date.now()}`, label: "New Link", href: "/p/new" },
                ])
              }
              className="rounded border border-zinc-700 px-3 py-1.5 text-xs hover:bg-zinc-800"
            >
              + Add Link
            </button>
            <button
              onClick={handleSaveMenu}
              disabled={isPending}
              className="rounded bg-zinc-800 px-3 py-1.5 text-xs font-semibold hover:bg-zinc-700"
            >
              Save Menu
            </button>
          </div>
        </div>
        <div className="space-y-2">
          {headerItems.map((item, idx) => (
            <div key={item.id} className="grid grid-cols-3 gap-3">
              <input
                value={item.label}
                onChange={(e) => {
                  const next = [...headerItems];
                  next[idx] = { ...item, label: e.target.value };
                  setHeaderItems(next);
                }}
                placeholder="Label"
                className="rounded border border-zinc-700 bg-zinc-950 px-3 py-1.5 text-sm"
              />
              <input
                value={item.href}
                onChange={(e) => {
                  const next = [...headerItems];
                  next[idx] = { ...item, href: e.target.value };
                  setHeaderItems(next);
                }}
                placeholder="/path"
                className="rounded border border-zinc-700 bg-zinc-950 px-3 py-1.5 text-sm font-mono"
              />
              <button
                onClick={() => setHeaderItems(headerItems.filter((_, i) => i !== idx))}
                className="rounded border border-red-900/50 bg-red-950/30 px-3 py-1.5 text-xs text-red-400 hover:bg-red-950/60"
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Sanitized Custom CSS */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-6 space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-400">
          Sanitized Custom CSS
        </h2>
        <textarea
          rows={5}
          value={tokens.customCss}
          onChange={(e) => setTokens({ ...tokens, customCss: e.target.value })}
          placeholder="/* Custom CSS rules injected safely into RootLayout */"
          className="w-full rounded-lg border border-zinc-700 bg-zinc-950 p-3 font-mono text-xs"
        />
      </div>
    </div>
  );
}
