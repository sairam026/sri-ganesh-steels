import React, { createContext, useContext, useEffect, useState } from "react";
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from "firebase/auth";
import { auth } from "@/core/services/firebase";

const CUSTOMER_EMAIL_DOMAIN = "@customer.sriganesh.local";

export function toCustomerAuthEmail(phone: string): string {
  const clean = phone.replace(/\D/g, "");
  return `${clean}${CUSTOMER_EMAIL_DOMAIN}`;
}

export function isCustomerUser(user: User | null): boolean {
  return Boolean(user?.email?.endsWith(CUSTOMER_EMAIL_DOMAIN));
}

export function getCustomerPhoneFromUser(user: User | null): string | null {
  if (!user?.email || !user.email.endsWith(CUSTOMER_EMAIL_DOMAIN)) return null;
  return user.email.replace(CUSTOMER_EMAIL_DOMAIN, "");
}

interface AuthContextValue {
  user: User | null;
  isOwner: boolean;
  customerPhone: string | null;
  loading: boolean;
  loginOwner: (email: string, password: string) => Promise<void>;
  logoutOwner: () => Promise<void>;
  loginCustomer: (phone: string, pin: string) => Promise<void>;
  registerCustomer: (phone: string, pin: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const isOwner = Boolean(user && !isCustomerUser(user));
  const customerPhone = getCustomerPhoneFromUser(user);

  const loginOwner = async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email, password);
  };

  const loginCustomer = async (phone: string, pin: string) => {
    await signInWithEmailAndPassword(auth, toCustomerAuthEmail(phone), pin);
  };

  const registerCustomer = async (phone: string, pin: string) => {
    await createUserWithEmailAndPassword(auth, toCustomerAuthEmail(phone), pin);
  };

  const logout = async () => {
    await signOut(auth);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isOwner,
        customerPhone,
        loading,
        loginOwner,
        logoutOwner: logout,
        loginCustomer,
        registerCustomer,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}
