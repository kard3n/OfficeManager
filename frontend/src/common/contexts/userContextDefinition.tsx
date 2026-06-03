import { createContext } from 'react';
import type { User } from '@/common/types/types';

export interface UserContextValue {
  users: User[];
  userMap: Record<number, User>;
  loading: boolean;
  refresh: () => Promise<void>;
}

export const UserContext = createContext<UserContextValue | null>(null);
