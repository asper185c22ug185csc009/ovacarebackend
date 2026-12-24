import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import type { AppUser, UserRole } from '../types';

interface AuthContextValue {
  user: AppUser | null;
  isAuthenticated: boolean;
  loginUser: (user: AppUser) => void;
  updateUserInfo: (partial: Partial<Pick<AppUser, 'full_name' | 'email' | 'phone'>>) => void;
  logout: () => void;
  hasRole: (role: UserRole) => boolean;
}

const STORAGE_KEY = 'ovacare_user';

function readStoredUser(): AppUser | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AppUser;
    if (!parsed || typeof parsed.id !== 'number' || !parsed.role) return null;
    return parsed;
  } catch {
    return null;
  }
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AppUser | null>(() => readStoredUser());

  const loginUser = useCallback((nextUser: AppUser) => {
    setUser(nextUser);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextUser));
  }, []);

  const updateUserInfo = useCallback(
    (partial: Partial<Pick<AppUser, 'full_name' | 'email' | 'phone'>>) => {
      setUser((prev) => {
        if (!prev) return prev;
        const updated = { ...prev, ...partial };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
        return updated;
      });
    },
    []
  );

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  const hasRole = useCallback(
    (role: UserRole) => user?.role?.toLowerCase() === role.toLowerCase(),
    [user]
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      loginUser,
      updateUserInfo,
      logout,
      hasRole,
    }),
    [user, loginUser, updateUserInfo, logout, hasRole]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
