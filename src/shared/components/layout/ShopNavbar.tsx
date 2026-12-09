import React, { useState } from "react";
import { Menu, X } from "lucide-react";
import { LanguageToggle } from "@/shared/components/widgets/LanguageToggle";

interface ShopNavbarProps {
  logoUrl: string;
  title: string;
  subtitle?: React.ReactNode;
  leadingAction?: React.ReactNode;
  desktopActions?: React.ReactNode;
  mobileActions?: (closeMenu: () => void) => React.ReactNode;
}

export const ShopNavbar: React.FC<ShopNavbarProps> = ({
  logoUrl,
  title,
  subtitle,
  leadingAction,
  desktopActions,
  mobileActions,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#F59E0B]/30 bg-gradient-to-r from-[#091C34] via-[#0F294A] to-[#163B6B] text-white shadow-lg">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
        {/* Left: Optional Back Button + Logo + Title */}
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          {leadingAction && <div className="shrink-0">{leadingAction}</div>}
          <div className="size-10 shrink-0 overflow-hidden rounded-xl border-2 border-[#FBBF24] bg-white shadow-md sm:size-12">
            <img
              src={logoUrl}
              alt={title}
              className="size-full object-cover"
            />
          </div>
          <div className="min-w-0">
            <h1 className="truncate text-sm font-extrabold text-[#FBBF24] sm:text-lg">
              {title}
            </h1>
            {subtitle && (
              <div className="truncate text-[11px] text-[#CBD5E1] sm:text-xs">
                {subtitle}
              </div>
            )}
          </div>
        </div>

        {/* Desktop Actions */}
        <div className="hidden items-center gap-2 md:flex">
          <LanguageToggle />
          {desktopActions}
        </div>

        {/* Mobile Hamburger Button */}
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          className="inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-white/25 bg-white/10 text-white transition-colors hover:bg-white/20 md:hidden"
        >
          {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      {/* Mobile Dropdown Drawer */}
      {menuOpen && (
        <div className="border-t border-white/15 bg-[#091C34] px-4 py-4 md:hidden">
          <div className="mx-auto flex max-w-6xl flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#CBD5E1]">Language</span>
              <LanguageToggle />
            </div>
            {mobileActions && (
              <div className="flex flex-col gap-2 pt-1">
                {mobileActions(closeMenu)}
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
