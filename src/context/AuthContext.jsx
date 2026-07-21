import { createContext, useContext, useMemo, useState, useCallback } from 'react';

const AUTH_STORAGE_KEY = 'dj_auth_user';

const AuthContext = createContext(null);

function loadStoredUser() {
  try {
    const raw =
      localStorage.getItem(AUTH_STORAGE_KEY) || sessionStorage.getItem(AUTH_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => loadStoredUser());
  const [isLoading, setIsLoading] = useState(false);

  const login = useCallback(async ({ username, password, rememberMe }) => {
    setIsLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 600));

    // Mock authentication — accept any non-empty credentials
    const authUser = {
      id: 1,
      name: 'Admin User',
      username: username.trim(),
      email: username.includes('@') ? username.trim() : `${username.trim()}@dipalijewellers.com`,
      role: 'Admin',
    };

    if (rememberMe) {
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authUser));
    } else {
      sessionStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authUser));
      localStorage.removeItem(AUTH_STORAGE_KEY);
    }

    setUser(authUser);
    setIsLoading(false);
    return { success: true, user: authUser };
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem(AUTH_STORAGE_KEY);
    sessionStorage.removeItem(AUTH_STORAGE_KEY);
  }, []);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isLoading,
      login,
      logout,
    }),
    [user, isLoading, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
