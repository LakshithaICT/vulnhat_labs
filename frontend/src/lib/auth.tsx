import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { api, ApiError } from "./api";
import { isFirebaseMode, signInWithGoogle, firebaseSignOut } from "./firebase";

export interface CurrentUser {
  id: string;
  email: string;
  display_name: string | null;
  role: "user" | "admin";
  is_banned: boolean;
}

interface AuthContextValue {
  user: CurrentUser | null;
  loading: boolean;
  authMode: "dev" | "firebase";
  devLogin: (email: string, displayName: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [loading, setLoading] = useState(true);
  const authMode = isFirebaseMode() ? "firebase" : "dev";

  const refresh = useCallback(async () => {
    try {
      const me = await api.get<CurrentUser>("/auth/me");
      setUser(me);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        setUser(null);
      } else {
        throw err;
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const devLogin = useCallback(
    async (email: string, displayName: string) => {
      const me = await api.post<CurrentUser>("/auth/dev-login", {
        email,
        display_name: displayName,
      });
      setUser(me);
    },
    [],
  );

  const loginWithGoogle = useCallback(async () => {
    const idToken = await signInWithGoogle();
    const me = await api.post<CurrentUser>("/auth/firebase-login", { id_token: idToken });
    setUser(me);
  }, []);

  const logout = useCallback(async () => {
    await api.post("/auth/logout");
    if (authMode === "firebase") await firebaseSignOut();
    setUser(null);
  }, [authMode]);

  return (
    <AuthContext.Provider value={{ user, loading, authMode, devLogin, loginWithGoogle, logout, refresh }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
