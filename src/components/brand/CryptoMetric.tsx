"use client";

import { useState } from "react";
import { Check, Copy, Clock } from "lucide-react";
import { cn } from "@/lib/utils";

export interface CryptoMetricProps {
  type?: "amount" | "timer" | "txhash";
  value: string;
  unit?: string;
  className?: string;
}

function truncateHash(hash: string): string {
  if (hash.length <= 14) return hash;
  return `${hash.slice(0, 6)}...${hash.slice(-4)}`;
}

export function CryptoMetric({
  type = "amount",
  value,
  unit,
  className,
}: CryptoMetricProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  if (type === "txhash") {
    return (
      <span
        className={cn(
          "font-tech inline-flex items-center gap-1.5 text-xs",
          className
        )}
        style={{ color: "var(--muted-foreground)" }}
      >
        <span title={value}>{truncateHash(value)}</span>
        <button
          type="button"
          onClick={handleCopy}
          aria-label={copied ? "Copied transaction hash" : "Copy transaction hash"}
          className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-transparent transition-colors hover:border-[var(--border)] hover:text-[var(--foreground)]"
        >
          {copied ? (
            <Check className="h-3.5 w-3.5 text-[#10B981]" aria-hidden="true" />
          ) : (
            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
          )}
        </button>
      </span>
    );
  }

  if (type === "timer") {
    return (
      <span
        className={cn(
          "font-tech inline-flex items-center gap-1.5 text-xs",
          className
        )}
        style={{ color: "var(--muted-foreground)" }}
      >
        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{value}</span>
      </span>
    );
  }

  return (
    <span
      className={cn(
        "font-tech inline-flex items-baseline gap-1.5 font-medium",
        className
      )}
    >
      <span style={{ color: "var(--foreground)" }}>{value}</span>
      {unit && (
        <span className="text-xs" style={{ color: "#10B981" }}>
          {unit}
        </span>
      )}
    </span>
  );
}
