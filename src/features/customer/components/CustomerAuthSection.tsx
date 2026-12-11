import React, { useState } from "react";
import { Lock, LogIn, Phone, UserPlus } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { FormInput } from "@/shared/components/widgets/inputs/FormInput";
import { FormDropDown } from "@/shared/components/widgets/dropdown/FormDropDown";
import { useAuth } from "@/core/context/AuthContext";
import { useLanguage } from "@/core/context/LanguageContext";
import { ensureCustomerMemberProfile } from "@/core/services/shopService";
import { type MemberRole } from "@/shared/types/loyalty";
import { appToast } from "@/shared/utils/helpers/appToast";

interface CustomerAuthSectionProps {
  onAccountCreated?: (phone: string) => Promise<void> | void;
}

export const CustomerAuthSection: React.FC<CustomerAuthSectionProps> = ({
  onAccountCreated,
}) => {
  const { t, lang } = useLanguage();
  const { loginCustomer, registerCustomer } = useAuth();

  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [authPhone, setAuthPhone] = useState("");
  const [authPin, setAuthPin] = useState("");
  const [regName, setRegName] = useState("");
  const [regVillage, setRegVillage] = useState("");
  const [regRole, setRegRole] = useState<MemberRole>("customer");
  const [authBusy, setAuthBusy] = useState(false);

  const handleCustomerAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPhone = authPhone.replace(/\D/g, "");
    if (cleanPhone.length !== 10) {
      appToast.error(
        lang === "en"
          ? "Please enter a valid 10-digit mobile number"
          : "దయచేసి 10 అంకెల ఫోన్ నంబర్ ఎంటర్ చేయండి",
      );
      return;
    }
    if (authPin.length < 6) {
      appToast.error(
        lang === "en"
          ? "PIN / Password must be at least 6 characters"
          : "PIN / పాస్‌వర్డ్ కనీసం 6 అక్షరాలు ఉండాలి",
      );
      return;
    }

    setAuthBusy(true);
    try {
      if (authMode === "login") {
        await loginCustomer(cleanPhone, authPin);
        appToast.success(
          lang === "en" ? "Welcome back!" : "లాగిన్ విజయవంతమైంది!",
        );
      } else {
        if (!regName.trim()) {
          appToast.error(
            lang === "en"
              ? "Please enter your name"
              : "దయచేసి మీ పేరు ఎంటర్ చేయండి",
          );
          setAuthBusy(false);
          return;
        }
        await registerCustomer(cleanPhone, authPin);
        await ensureCustomerMemberProfile({
          phone: cleanPhone,
          name: regName.trim(),
          village: regVillage.trim() || "Chandur",
          role: regRole,
        });
        await onAccountCreated?.(cleanPhone);
        appToast.success(
          lang === "en"
            ? "Account created & logged in!"
            : "ఖాతా తెరవబడింది & లాగిన్ అయ్యారు!",
        );
      }
      setAuthPin("");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Authentication failed";
      appToast.error(
        authMode === "login"
          ? "Invalid mobile number or PIN"
          : "Registration failed",
        msg,
      );
    } finally {
      setAuthBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-xl">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-base font-extrabold text-[#0F294A] sm:text-lg">
          <Lock className="size-5 text-[#F59E0B]" />
          {authMode === "login"
            ? t.customer.authLoginTitle
            : t.customer.authRegisterTitle}
        </h2>
      </div>

      {/* Login / Register Mode Switch */}
      <div className="mb-4 grid grid-cols-2 gap-2 rounded-xl bg-[#F1F5F9] p-1">
        <Button
          type="button"
          size="sm"
          variant={authMode === "login" ? "default" : "ghost"}
          onClick={() => setAuthMode("login")}
        >
          <LogIn className="size-4" />
          {t.customer.authLoginTab}
        </Button>
        <Button
          type="button"
          size="sm"
          variant={authMode === "register" ? "default" : "ghost"}
          onClick={() => setAuthMode("register")}
        >
          <UserPlus className="size-4" />
          {t.customer.authRegisterTab}
        </Button>
      </div>

      <form onSubmit={handleCustomerAuth} className="space-y-3">
        {authMode === "register" && (
          <div className="grid gap-3 sm:grid-cols-3">
            <FormInput
              label={t.customer.yourName}
              value={regName}
              onChange={(e) => setRegName(e.target.value)}
              placeholder="e.g., Sidhu"
            />
            <FormInput
              label={t.customer.villageArea}
              value={regVillage}
              onChange={(e) => setRegVillage(e.target.value)}
              placeholder="Chandur"
            />
            <FormDropDown
              label={t.admin.roleLabel}
              value={regRole}
              onValueChange={(v) => setRegRole(v as MemberRole)}
              options={[
                { label: t.customer.roleCustomer, value: "customer" },
                { label: t.customer.roleMason, value: "mason" },
                { label: t.customer.rolePainter, value: "painter" },
              ]}
            />
          </div>
        )}

        <div className="grid gap-3 sm:grid-cols-2">
          <FormInput
            label={t.customer.authPhoneLabel}
            type="tel"
            maxLength={10}
            value={authPhone}
            onChange={(e) => setAuthPhone(e.target.value.replace(/\D/g, ""))}
            placeholder="9848012345"
            leftIcon={<Phone className="size-4" />}
          />
          <FormInput
            label={
              authMode === "login"
                ? t.customer.authPinLabel
                : t.customer.authCreatePinLabel
            }
            type="password"
            value={authPin}
            onChange={(e) => setAuthPin(e.target.value)}
            placeholder="••••••"
            leftIcon={<Lock className="size-4" />}
          />
        </div>

        <Button
          type="submit"
          variant="gold"
          size="lg"
          className="w-full"
          disabled={authBusy}
        >
          {authMode === "login" ? (
            <LogIn className="size-4" />
          ) : (
            <UserPlus className="size-4" />
          )}
          {authBusy
            ? t.common.loading
            : authMode === "login"
              ? t.customer.authLoginBtn
              : t.customer.authRegisterBtn}
        </Button>
      </form>
    </div>
  );
};

export default CustomerAuthSection;
