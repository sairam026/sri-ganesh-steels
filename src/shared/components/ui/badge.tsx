import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/shared/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-md px-2.5 py-0.5 text-xs font-extrabold transition-colors",
  {
    variants: {
      variant: {
        default: "bg-[#0F294A] text-white",
        gold: "bg-[#FEF3C7] text-[#92400E] border border-[#F59E0B]/40",
        mason: "bg-[#DBEAFE] text-[#1E40AF]",
        painter: "bg-[#FCE7F3] text-[#9D174D]",
        success: "bg-[#D1FAE5] text-[#065F46]",
        danger: "bg-[#FEE2E2] text-[#B91C1C]",
        outline: "border border-[#CBD5E1] text-[#334155] bg-white",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
