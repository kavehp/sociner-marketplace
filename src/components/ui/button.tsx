import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#10B981] disabled:pointer-events-none disabled:opacity-50 shadow-none",
  {
    variants: {
      variant: {
        default:
          "bg-[#10B981] text-[#09090B] hover:bg-[#059669] font-semibold",
        contrast:
          "bg-[var(--foreground)] text-[var(--background)] hover:opacity-90 font-semibold",
        outline:
          "border border-[var(--border)] bg-transparent text-[var(--foreground)] hover:border-[#3F3F46] hover:bg-[var(--card)]",
        ghost:
          "bg-transparent text-[var(--foreground)] hover:bg-[var(--card)]",
        destructive:
          "bg-[var(--destructive)] text-[#FAFAFA] hover:opacity-90",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-8 px-3 text-xs",
        lg: "h-11 px-6 text-sm",
        icon: "h-9 w-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export function Button({ className, variant, size, ...props }: ButtonProps) {
  return (
    <button
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { buttonVariants };
