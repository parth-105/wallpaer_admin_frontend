import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { STORAGE_KEYS } from '../config';

interface AdminInfo {
  id: string;
  email: string;
}

interface AuthContextValue {
  token: string | null;
  admin: AdminInfo | null;
  login: (token: string, admin: AdminInfo) => void;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);

interface Props {
  children: React.ReactNode;
}

type StoredAdmin = AdminInfo | null;

export function AuthProvider({ children }: Props) {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(STORAGE_KEYS.token));
  const [admin, setAdmin] = useState<StoredAdmin>(() => {
    const raw = localStorage.getItem(STORAGE_KEYS.admin);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as AdminInfo;
    } catch (_) {
      return null;
    }
  });

  useEffect(() => {
    if (token) {
      localStorage.setItem(STORAGE_KEYS.token, token);
    } else {
      localStorage.removeItem(STORAGE_KEYS.token);
    }
  }, [token]);

  useEffect(() => {
    if (admin) {
      localStorage.setItem(STORAGE_KEYS.admin, JSON.stringify(admin));
    } else {
      localStorage.removeItem(STORAGE_KEYS.admin);
    }
  }, [admin]);

  const login = useCallback((nextToken: string, nextAdmin: AdminInfo) => {
    setToken(nextToken);
    setAdmin(nextAdmin);
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    setAdmin(null);
  }, []);

  const value = useMemo(
    () => ({
      token,
      admin,
      login,
      logout,
    }),
    [admin, login, logout, token]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
