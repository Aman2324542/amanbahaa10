'use client';
import {
  createContext, useContext, useEffect, useState, ReactNode,
} from 'react';
import { store } from '@/lib/store';
import { seedDemoData } from '@/lib/seed';
import type { User } from '@/lib/types';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  isAdmin: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (name: string, email: string, password: string) => Promise<User>;
  logout: () => void;
  refresh: () => void;
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    seedDemoData();
    const sid = store.getSession();
    if (sid) {
      const u = store.getUser(sid);
      if (u) setUser(u);
    }
    setLoading(false);
  }, []);

  const login = async (email: string, password: string): Promise<User> => {
    const u = store.authenticate(email, password);
    if (!u) throw new Error('Invalid credentials');
    store.setSession(u.id);
    setUser(u);
    return u;
  };

  const register = async (name: string, email: string, password: string): Promise<User> => {
    if (store.getUserByEmail(email)) throw new Error('Email exists');
    const u = store.createUser({ name, email, password });
    store.setSession(u.id);
    setUser(u);
    return u;
  };

  const logout = () => {
    store.clearSession();
    setUser(null);
  };

  const refresh = () => {
    const sid = store.getSession();
    if (sid) {
      const u = store.getUser(sid);
      if (u) setUser(u);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user, loading, login, register, logout, refresh,
        isAdmin: user?.role === 'admin',
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
