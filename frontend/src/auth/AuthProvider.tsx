import { type ReactNode, useState, useEffect, useCallback } from 'react';
import { AuthContext } from '@/auth/AuthContext.ts';
import { config } from '@/config.ts';
import logger from '@/common/logger';
import { useNavigate } from 'react-router-dom';
import type { User } from '@/common/types/types.ts';

interface Props {
  children: ReactNode;
}

export function AuthProvider({ children }: Props) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const refreshUser = useCallback(async () => {
    try {
      const res = await fetch(`${config.backendUrl}/users/me`, { credentials: 'include' });
      if (res.ok) setUser(await res.json());
      else setUser(null);
    } catch {
      setUser(null);
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await fetch(`${config.logoutUrl}`, {
        method: 'POST',
        credentials: 'include',
      });
    } catch (err) {
      logger.error('Logout error', err);
    } finally {
      setUser(null);
      navigate('/login', { replace: true });
    }
  }, [navigate]);

  useEffect(() => {
    refreshUser().finally(() => setLoading(false));
  }, [refreshUser]);

  return (
    <AuthContext.Provider value={{ user, loading, refreshUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
