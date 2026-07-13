import { createContext } from "react";

import type { User } from "@/types/auth";

export interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (token: string, user: User, refreshTokenValue?: string) => void;
  logout: () => void;
}

export const defaultAuthContext: AuthContextType = {
  user: null,
  token: null,
  login: () => undefined,
  logout: () => undefined,
};

export const AuthContext = createContext<AuthContextType>(defaultAuthContext);
