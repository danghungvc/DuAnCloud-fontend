import React, { createContext, useEffect, useMemo, useState } from "react";
import { api } from "../api";
import type { AuthSession } from "../api/types";

type AuthState = {
  user: AuthSession["user"] | null;
  loading: boolean;
  login(email: string, password: string): Promise<void>;
  register(name: string, email: string, password: string): Promise<void>;
  logout(): Promise<void>;
};

export const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthSession["user"] | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.auth
      .me()
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  const value = useMemo<AuthState>(
    () => ({
      user,
      loading,
      async login(email, password) {
        const s = await api.auth.login({ email, password });
        setUser(s.user);
      },
      async register(name, email, password) {
        const s = await api.auth.register({ name, email, password });
        setUser(s.user);
      },
      async logout() {
        await api.auth.logout();
        setUser(null);
      }
    }),
    [user, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
