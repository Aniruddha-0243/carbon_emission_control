import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

const AuthContext = createContext(null);
const STORAGE_KEY = "carbon_site_auth";

async function apiRequest(path, options = {}) {
  const response = await fetch(path, options);
  const payload = await response.json().catch(() => ({}));
  if (!response.ok || payload.ok === false) {
    throw new Error(payload.error || "Request failed.");
  }
  return payload;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) {
      setIsLoading(false);
      return;
    }

    try {
      const parsed = JSON.parse(saved);
      if (!parsed?.token) {
        setIsLoading(false);
        return;
      }

      setToken(parsed.token);
      apiRequest("/api/auth/me", {
        headers: { Authorization: `Bearer ${parsed.token}` },
      })
        .then((res) => {
          setUser(res.user);
          localStorage.setItem(STORAGE_KEY, JSON.stringify({ token: parsed.token, user: res.user }));
        })
        .catch(() => {
          localStorage.removeItem(STORAGE_KEY);
          setToken("");
          setUser(null);
        })
        .finally(() => setIsLoading(false));
    } catch (_error) {
      localStorage.removeItem(STORAGE_KEY);
      setIsLoading(false);
    }
  }, []);

  const persistAuth = useCallback((nextToken, nextUser) => {
    setToken(nextToken);
    setUser(nextUser);
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ token: nextToken, user: nextUser }));
  }, []);

  const signup = useCallback(async ({ name, email, password }) => {
    const res = await apiRequest("/api/auth/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password }),
    });
    persistAuth(res.token, res.user);
    return { ok: true };
  }, [persistAuth]);

  const login = useCallback(async (email, password) => {
    const res = await apiRequest("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    persistAuth(res.token, res.user);
    return { ok: true };
  }, [persistAuth]);

  const logout = useCallback(() => {
    setUser(null);
    setToken("");
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  const authedRequest = useCallback(async (path, options = {}) => {
    if (!token) {
      throw new Error("Please login first.");
    }

    const headers = {
      ...(options.headers || {}),
      Authorization: `Bearer ${token}`,
    };
    return apiRequest(path, { ...options, headers });
  }, [token]);

  const value = useMemo(
    () => ({
      user,
      token,
      isAuthenticated: Boolean(user && token),
      isLoading,
      signup,
      login,
      logout,
      authedRequest,
    }),
    [user, token, isLoading, signup, login, logout, authedRequest]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
