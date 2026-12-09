import * as React from "react";
import { cn } from "@/shared/lib/utils";

interface AppLoaderProps {
  label?: string;
  className?: string;
}

export const AppLoader: React.FC<AppLoaderProps> = ({
  label = "లోడ్ అవుతోంది...",
  className,
}) => {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-3 py-10",
        className,
      )}
    >
      <div className="size-9 animate-spin rounded-full border-4 border-[#E2E8F0] border-t-[#0F294A] border-r-[#F59E0B]" />
      {label && (
        <p className="text-sm font-semibold text-[#64748B]">{label}</p>
      )}
    </div>
  );
};
