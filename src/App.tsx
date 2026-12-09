import { BrowserRouter } from "react-router-dom";
import { AuthProvider } from "@/core/context/AuthContext";
import { LanguageProvider } from "@/core/context/LanguageContext";
import { AppRoutes } from "@/routes/AppRoutes";
import { Toaster } from "@/shared/components/ui/sonner";

export function App() {
  return (
    <BrowserRouter>
      <LanguageProvider>
        <AuthProvider>
          <AppRoutes />
          <Toaster />
        </AuthProvider>
      </LanguageProvider>
    </BrowserRouter>
  );
}

export default App;
