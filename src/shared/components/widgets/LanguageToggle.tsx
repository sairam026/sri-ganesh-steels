import React from "react";
import { Languages } from "lucide-react";
import { useLanguage } from "@/core/context/LanguageContext";
import { cn } from "@/shared/lib/utils";

interface LanguageToggleProps {
  className?: string;
}

export const LanguageToggle: React.FC<LanguageToggleProps> = ({
  className,
}) => {
  const { lang, setLang } = useLanguage();

  return (
    <div
      className={cn(
        "inline-flex items-center rounded-xl border border-white/25 bg-white/10 p-0.5 text-xs font-extrabold",
        className,
      )}
      role="group"
      aria-label="Language switcher"
    >
      <Languages className="mx-1.5 size-3.5 text-[#FBBF24]" />
      <button
        type="button"
        onClick={() => setLang("en")}
        className={cn(
          "cursor-pointer rounded-lg px-2.5 py-1 transition-colors",
          lang === "en"
            ? "bg-[#F59E0B] text-[#091C34]"
            : "text-white hover:bg-white/10",
        )}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => setLang("te")}
        className={cn(
          "cursor-pointer rounded-lg px-2.5 py-1 transition-colors",
          lang === "te"
            ? "bg-[#F59E0B] text-[#091C34]"
            : "text-white hover:bg-white/10",
        )}
      >
        తెలుగు
      </button>
    </div>
  );
};
