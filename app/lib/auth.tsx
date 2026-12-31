import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import { httpClient } from '~/api/client';

interface User {
  id: string;
  email: string;
  role: string;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);
const USER_KEY = 'video-gen-user';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    try {
      const stored = localStorage.getItem(USER_KEY);
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const token = httpClient.getAccessToken();
    if (!token) {
      setIsLoading(false);
      return;
    }
    httpClient
      .get('/auth/me')
      .then((data: unknown) => {
        const userData = data as User;
        setUser(userData);
        localStorage.setItem(USER_KEY, JSON.stringify(userData));
        if (userData?.id) window.umami?.identify(userData.id);
      })
      .catch(() => {
        httpClient.clearAccessToken();
        setUser(null);
        localStorage.removeItem(USER_KEY);
      })
      .finally(() => setIsLoading(false));
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const result = await httpClient.post<{ access_token: string }>('/auth/login', { email, password });
    httpClient.setAccessToken(result.access_token);
    const me = await httpClient.get<User>('/auth/me');
    setUser(me);
    localStorage.setItem(USER_KEY, JSON.stringify(me));
    if (me?.id) window.umami?.identify(me.id);
  }, []);

  const register = useCallback(async (email: string, username: string, password: string) => {
    const result = await httpClient.post<{ access_token: string }>('/auth/register', { email, username, password });
    httpClient.setAccessToken(result.access_token);
    const me = await httpClient.get<User>('/auth/me');
    setUser(me);
    localStorage.setItem(USER_KEY, JSON.stringify(me));
    if (me?.id) window.umami?.identify(me.id);
  }, []);

  const logout = useCallback(async () => {
    try {
      await httpClient.post('/auth/logout', {});
    } catch {}
    httpClient.clearAccessToken();
    setUser(null);
    localStorage.removeItem(USER_KEY);
  }, []);

  return (
    <AuthContext.Provider value={{ user, isLoading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
