import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, LogIn } from "lucide-react";
import { useAuth } from "@/core/context/AuthContext";
import { useLanguage } from "@/core/context/LanguageContext";
import { Button } from "@/shared/components/ui/button";
import { FormInput } from "@/shared/components/widgets/inputs/FormInput";
import { ShopNavbar } from "@/shared/components/layout/ShopNavbar";
import { DEFAULT_SITE_SETTINGS, type SiteSettings } from "@/shared/types/loyalty";
import { SHOP_IMAGES } from "@/shared/utils/constants/images";
import { appToast } from "@/shared/utils/helpers/appToast";

interface AdminLoginSectionProps {
  settings: SiteSettings;
}

export const AdminLoginSection: React.FC<AdminLoginSectionProps> = ({
  settings,
}) => {
  const navigate = useNavigate();
  const { loginOwner } = useAuth();
  const { t, lang } = useLanguage();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  const loginShopName =
    lang === "en" && settings.shopName === DEFAULT_SITE_SETTINGS.shopName
      ? "Sri Ganesh Steels & Cement"
      : settings.shopName;

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      appToast.error(
        lang === "en"
          ? "Please enter email and password"
          : "ఈమెయిల్ మరియు పాస్‌వర్డ్ ఎంటర్ చేయండి",
      );
      return;
    }
    setLoggingIn(true);
    try {
      await loginOwner(email.trim(), password);
      appToast.success(
        lang === "en" ? "Owner login successful!" : "ఓనర్ లాగిన్ విజయవంతమైంది!",
      );
    } catch {
      appToast.error(
        lang === "en"
          ? "Invalid email or password"
          : "తప్పు ఈమెయిల్ లేదా పాస్‌వర్డ్",
      );
    } finally {
      setLoggingIn(false);
    }
  };

  return (
    <div className="flex min-h-[100dvh] flex-col bg-[#F1F5F9]">
      {/* Fixed Top Navbar with Mobile Hamburger (without Customer & Admin buttons) */}
      <ShopNavbar
        logoUrl={settings.logoUrl || SHOP_IMAGES.logo}
        title={loginShopName}
        subtitle={t.admin.loginTitle}
        desktopActions={
          <Button
            variant="outlineLight"
            size="sm"
            onClick={() => navigate("/")}
          >
            <ArrowLeft className="size-4" />
            {t.common.home}
          </Button>
        }
        mobileActions={(closeMenu) => (
          <Button
            variant="outlineLight"
            className="w-full justify-start"
            onClick={() => {
              closeMenu();
              navigate("/");
            }}
          >
            <ArrowLeft className="size-4" />
            {t.common.backToHome}
          </Button>
        )}
      />

      {/* Centered Login Card */}
      <div className="flex flex-1 items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-md rounded-3xl border border-[#CBD5E1] bg-white p-6 shadow-xl sm:p-8">
          <div className="mb-6 flex flex-col items-center text-center">
            <div className="mb-3 size-16 overflow-hidden rounded-2xl border-2 border-[#F59E0B] bg-white shadow-md">
              <img
                src={settings.logoUrl || SHOP_IMAGES.logo}
                alt="Sri Ganesh Steels"
                className="size-full object-cover"
              />
            </div>
            <h2 className="text-xl font-extrabold text-[#0F294A]">
              {t.admin.loginTitle}
            </h2>
            <p className="mt-1 text-xs font-semibold text-[#64748B]">
              {loginShopName}
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <FormInput
              label={t.admin.ownerEmail}
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="owner@gmail.com"
            />
            <FormInput
              label={t.admin.password}
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
            <Button
              type="submit"
              variant="gold"
              size="lg"
              className="mt-2 w-full"
              disabled={loggingIn}
            >
              <LogIn className="size-4" />
              {loggingIn ? t.admin.loggingIn : t.admin.loginBtn}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AdminLoginSection;
