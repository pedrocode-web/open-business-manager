import { createContext, useEffect, useMemo, useState } from "react";
import { authService } from "@/services/api";
import { tokenStorage } from "@/lib/http";
import type { User } from "@/types";

type AuthContextValue = {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
};

export const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const bootstrap = async () => {
      if (!tokenStorage.get()) {
        setLoading(false);
        return;
      }

      try {
        const profile = await authService.me();
        setUser(profile);
      } catch {
        tokenStorage.clear();
      } finally {
        setLoading(false);
      }
    };

    void bootstrap();
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      login: async (email, password) => {
        const { token, user: authUser } = await authService.login({ email, password });
        tokenStorage.set(token);
        setUser(authUser);
      },
      logout: () => {
        tokenStorage.clear();
        setUser(null);
      },
    }),
    [loading, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
