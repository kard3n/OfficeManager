import { useAuth } from '@/auth/useAuth.tsx';
import { hasAnyRole } from '@/common/utils/userUtils.ts';
import type { UserRole } from '@/common/types/types.ts';

/**
 * A hook to retrieve the current user's permissions.
 * Maps the roles of the user to their corresponding permissions.
 * Should be extended if more roles are added.
 */
export function usePermissions() {
  const { user } = useAuth();

  return {
    hasAnyRole: (roles: UserRole[]) => hasAnyRole(user, roles),
    isAdmin: hasAnyRole(user, ['ROLE_ADMIN']),
    canManageLunch: hasAnyRole(user, ['ROLE_ADMIN', 'ROLE_LUNCH_RESPONSIBLE']),
    canManageReports: hasAnyRole(user, ['ROLE_ADMIN', 'ROLE_REPORTS_RESPONSIBLE']),
  };
}
