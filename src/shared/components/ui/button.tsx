import * as React from "react";
import { Slot as SlotPrimitive } from "radix-ui";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/shared/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-bold transition-all duration-150 cursor-pointer disabled:pointer-events-none disabled:opacity-60 disabled:cursor-not-allowed [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:ring-2 focus-visible:ring-offset-2 active:scale-[0.98]",
  {
    variants: {
      variant: {
        default:
          "bg-[#0F294A] text-white hover:bg-[#163B6B] active:bg-[#091C34] shadow-sm focus-visible:ring-[#0F294A]/40",
        gold:
          "bg-gradient-to-r from-[#F59E0B] to-[#FBBF24] text-[#091C34] hover:brightness-105 shadow-md shadow-amber-500/25 focus-visible:ring-[#F59E0B]/40",
        paintBlue:
          "bg-[#2563EB] text-white hover:bg-[#1D4ED8] shadow-sm focus-visible:ring-[#2563EB]/40",
        success:
          "bg-[#10B981] text-white hover:bg-[#059669] shadow-sm focus-visible:ring-[#10B981]/40",
        destructive:
          "bg-[#FEE2E2] text-[#B91C1C] hover:bg-[#FECACA] border border-[#FCA5A5] focus-visible:ring-[#EF4444]/40",
        outline:
          "border border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] text-[#0F172A] focus-visible:ring-[#0F294A]/30",
        outlineLight:
          "border border-white/25 bg-white/10 text-white hover:bg-white/20 focus-visible:ring-white/40",
        secondary:
          "bg-[#F1F5F9] text-[#0F294A] hover:bg-[#E2E8F0] focus-visible:ring-[#0F294A]/30",
        ghost: "hover:bg-[#F1F5F9] text-[#334155] hover:text-[#0F172A]",
        link: "text-[#0F294A] underline-offset-4 hover:underline p-0 h-auto font-bold",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-8 rounded-lg px-3 text-xs",
        lg: "h-11 rounded-xl px-6 text-base",
        xl: "h-12 rounded-xl px-8 text-base",
        icon: "size-9",
        "icon-sm": "size-8",
        "icon-lg": "size-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  }) {
  const Comp = asChild ? SlotPrimitive.Root : "button";

  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
