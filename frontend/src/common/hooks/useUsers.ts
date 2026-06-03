import { useContext } from 'react';
import { UserContext } from '@/common/contexts/userContextDefinition';
import type { UserContextValue } from '@/common/contexts/userContextDefinition';

export const useUsers = (): UserContextValue => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUsers must be used within UserProvider');
  }
  return context;
};
