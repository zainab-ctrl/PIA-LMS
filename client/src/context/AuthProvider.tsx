import { useState, type ReactNode } from "react";

import { AuthContext, type AuthContextType } from "./AuthContext";
import type { User } from "@/types/auth";

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem("token"));
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem("user");
    return saved ? JSON.parse(saved) : null;
  });

  function login(token: string, user: User, refreshTokenValue?: string) {
    localStorage.setItem("token", token);

    if (refreshTokenValue) {
      localStorage.setItem("refreshToken", refreshTokenValue);
    }

    localStorage.setItem("user", JSON.stringify(user));

    setToken(token);
    setUser(user);
  }

  function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("user");

    setToken(null);
    setUser(null);
  }

  const value: AuthContextType = {
    token,
    user,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
