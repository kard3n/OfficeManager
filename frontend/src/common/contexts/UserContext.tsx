import React, { useEffect, useState } from 'react';
import type { User } from '@/common/types/types';
import { UserContext } from '@/common/contexts/userContextDefinition';
import { fetchAllUsers } from '@/common/api/users';
import logger from '@/common/logger';

export const UserProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [users, setUsers] = useState<User[]>([]);
  const [userMap, setUserMap] = useState<Record<number, User>>({});
  const [loading, setLoading] = useState(true);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const fetched = await fetchAllUsers();
      setUsers(fetched);
      const map: Record<number, User> = {};
      fetched.forEach((u) => {
        if (u.id !== undefined) {
          map[u.id] = u;
        }
      });
      setUserMap(map);
    } catch (e) {
      logger.error('UserProvider: fetchAllUsers failed', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  return (
    <UserContext.Provider value={{ users, userMap, loading, refresh: loadUsers }}>
      {children}
    </UserContext.Provider>
  );
};
