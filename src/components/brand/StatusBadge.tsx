import { Check, EyeOff, ShoppingBag } from "lucide-react";
import { cn } from "@/lib/utils";

export type StatusBadgeVariant =
  | "escrow-locked"
  | "verified"
  | "blind"
  | "ready-made";

export interface StatusBadgeProps {
  variant: StatusBadgeVariant;
  label?: string;
  className?: string;
}

export function StatusBadge({ variant, label, className }: StatusBadgeProps) {
  if (variant === "escrow-locked") {
    return (
      <span
        className={cn(
          "font-tech inline-flex items-center gap-2 rounded-md border px-2.5 py-1 text-[11px] font-medium uppercase tracking-wider",
          className
        )}
        style={{
          borderColor: "var(--border)",
          backgroundColor: "var(--card)",
          color: "var(--foreground)",
        }}
      >
        <span className="relative flex h-1.5 w-1.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#10B981] opacity-75" />
          <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#10B981]" />
        </span>
        {label ?? "ESCROW LOCKED"}
      </span>
    );
  }

  if (variant === "verified") {
    return (
      <span
        className={cn(
          "font-tech inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-medium uppercase tracking-wider",
          className
        )}
        style={{
          borderColor: "var(--border)",
          backgroundColor: "var(--card)",
          color: "#10B981",
        }}
      >
        <Check className="h-3 w-3 stroke-[2.5]" aria-hidden="true" />
        {label ?? "VERIFIED"}
      </span>
    );
  }

  if (variant === "blind") {
    return (
      <span
        className={cn(
          "font-tech inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-medium uppercase tracking-wider",
          className
        )}
        style={{
          borderColor: "var(--border)",
          backgroundColor: "var(--secondary)",
          color: "var(--muted-foreground)",
        }}
      >
        <EyeOff className="h-3 w-3" aria-hidden="true" />
        {label ?? "BLIND CONTEST"}
      </span>
    );
  }

  return (
    <span
      className={cn(
        "font-tech inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-medium uppercase tracking-wider",
        className
      )}
      style={{
        borderColor: "var(--border)",
        backgroundColor: "var(--card)",
        color: "var(--foreground)",
      }}
    >
      <ShoppingBag className="h-3 w-3 text-[#10B981]" aria-hidden="true" />
      {label ?? "READY-MADE"}
    </span>
  );
}
