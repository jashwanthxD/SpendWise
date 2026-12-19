import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { loginUser, registerUser, setUnauthorizedHandler, tokenStore } from "../services/api";

const AuthContext = createContext(null);
const USER_KEY = "spendwise_user";

const readStoredUser = () => {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY));
  } catch {
    return null;
  }
};

const EMPTY_SESSION = { token: null, user: null };

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => {
    const token = tokenStore.get();
    const user = readStoredUser();
    return token && user ? { token, user } : EMPTY_SESSION;
  });

  const persist = useCallback(({ token, user }) => {
    tokenStore.set(token);
    try {
      localStorage.setItem(USER_KEY, JSON.stringify(user));
    } catch {
      /* ignore */
    }
    setSession({ token, user });
  }, []);

  const logout = useCallback(() => {
    tokenStore.clear();
    try {
      localStorage.removeItem(USER_KEY);
    } catch {
      /* ignore */
    }
    setSession(EMPTY_SESSION);
  }, []);

  // An expired or invalid token anywhere in the app sends the user back to sign in.
  useEffect(() => {
    setUnauthorizedHandler(logout);
    return () => setUnauthorizedHandler(null);
  }, [logout]);

  const login = useCallback(async (credentials) => persist(await loginUser(credentials)), [persist]);
  const register = useCallback(async (details) => persist(await registerUser(details)), [persist]);

  const value = useMemo(
    () => ({
      user: session.user,
      isAuthenticated: Boolean(session.token),
      login,
      register,
      logout,
    }),
    [session, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside <AuthProvider>");
  return context;
}
