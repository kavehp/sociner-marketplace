"use client";

import { useId } from "react";
import { cn } from "@/lib/utils";

export interface SocinerLogoProps {
  variant?: "lockup" | "mark" | "watermark" | "animated";
  size?: number;
  showWordmark?: boolean;
  className?: string;
}

export function SocinerLogo({
  variant = "lockup",
  size = 28,
  showWordmark,
  className,
}: SocinerLogoProps) {
  const rawId = useId();
  const maskId = `sociner-eclipse-mask-${rawId.replace(/:/g, "")}`;
  const isWatermark = variant === "watermark";
  const isAnimated = variant === "animated";
  const shouldShowWordmark =
    showWordmark !== undefined ? showWordmark : variant === "lockup";

  const wordmarkSize = Math.round(size * 0.78);

  return (
    <span
      className={cn(
        "inline-flex items-center select-none",
        isAnimated && "sociner-logo-enter",
        className
      )}
      style={{ gap: `${Math.max(8, Math.round(size * 0.34))}px` }}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="Sociner Eclipse Node mark"
        className="shrink-0"
      >
        {isWatermark ? (
          <g stroke="currentColor" strokeWidth="2.5" opacity="0.32">
            <circle cx="50" cy="50" r="46" />
            <circle cx="60" cy="40" r="24" />
            <circle cx="64" cy="36" r="10" fill="currentColor" stroke="none" />
          </g>
        ) : (
          <>
            <defs>
              <mask id={maskId}>
                <rect x="0" y="0" width="100" height="100" fill="white" />
                <circle cx="60" cy="40" r="24" fill="black" />
              </mask>
            </defs>
            <circle
              cx="50"
              cy="50"
              r="46"
              fill="currentColor"
              mask={`url(#${maskId})`}
            />
            <circle
              cx="64"
              cy="36"
              r="10"
              fill="#10B981"
              className={isAnimated ? "sociner-node-pulse" : undefined}
            />
          </>
        )}
      </svg>

      {shouldShowWordmark && (
        <span
          style={{
            fontFamily: "var(--font-heading), system-ui, sans-serif",
            fontWeight: 600,
            letterSpacing: "-0.03em",
            fontSize: `${wordmarkSize}px`,
            lineHeight: 1,
          }}
        >
          sociner
        </span>
      )}
    </span>
  );
}
