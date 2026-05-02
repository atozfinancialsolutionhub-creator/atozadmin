import { createContext, useContext, useState, useEffect, ReactNode } from "react";

interface AdminAuthContextType {
  token: string | null;
  adminEmail: string | null;
  login: (token: string, email: string) => void;
  logout: () => void;
  isAuthenticated: boolean;
}

const AdminAuthContext = createContext<AdminAuthContextType | undefined>(undefined);

export const AdminAuthProvider = ({ children }: { children: ReactNode }) => {
  const [token, setToken] = useState<string | null>(
    localStorage.getItem("admin_token")
  );
  const [adminEmail, setAdminEmail] = useState<string | null>(
    localStorage.getItem("admin_email")
  );

  const login = (newToken: string, email: string) => {
    localStorage.setItem("admin_token", newToken);
    localStorage.setItem("admin_email", email);
    setToken(newToken);
    setAdminEmail(email);
  };

  const logout = () => {
    localStorage.removeItem("admin_token");
    localStorage.removeItem("admin_email");
    setToken(null);
    setAdminEmail(null);
  };

  const isAuthenticated = !!token;

  // check token expiry only once on mount
  useEffect(() => {
    if (!token) return;
    try {
      const payload = JSON.parse(atob(token.split(".")[1]));
      if (payload.exp * 1000 < Date.now()) {
        logout();
      }
    } catch {
      logout();
    }
  }, []); // ⚠️ important: no token dependency

  return (
    <AdminAuthContext.Provider
      value={{ token, adminEmail, login, logout, isAuthenticated }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
};

export const useAdminAuth = () => {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) {
    throw new Error("useAdminAuth must be used within AdminAuthProvider");
  }
  return ctx;
};