import React from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { LandingPageScreen } from "@/features/landing/screens/LandingPageScreen";
import { CustomerPortalScreen } from "@/features/customer/screens/CustomerPortalScreen";
import { AdminDashboardScreen } from "@/features/admin/screens/AdminDashboardScreen";

export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      <Route path="/" element={<LandingPageScreen />} />
      <Route path="/customer" element={<CustomerPortalScreen />} />
      <Route path="/admin" element={<AdminDashboardScreen />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};
