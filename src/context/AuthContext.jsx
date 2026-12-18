import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  clearAuthSession,
  getStoredToken,
  getStoredUser,
  loginRequest,
  setAuthSession,
  setUnauthorizedHandler,
} from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => getStoredToken());
  const [user, setUser] = useState(() => getStoredUser());

  const logout = useCallback(() => {
    clearAuthSession();
    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(logout);
    return () => setUnauthorizedHandler(null);
  }, [logout]);

  const login = useCallback(async (email, password) => {
    const data = await loginRequest(email.trim(), password);
    const receivedToken = data?.token || data?.accessToken || data?.jwt;
    if (!receivedToken) {
      throw new Error('Authentication succeeded without a valid session token.');
    }
    const profile = {
      email: email.trim(),
      name: data?.user?.name || email.trim().split('@')[0],
      role: data?.user?.role || 'operator',
    };
    setAuthSession(receivedToken, profile);
    setToken(receivedToken);
    setUser(profile);
    return profile;
  }, []);

  const value = useMemo(
    () => ({
      token,
      user,
      isAuthenticated: Boolean(token),
      login,
      logout,
    }),
    [token, user, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
