import { useUsers } from '@/common/hooks/useUsers';
import type { User, UserRole } from '@/common/types/types';

/**
 * UserNames
 *
 * Uses the global user cache to fetch user data if only an ID is provided.
 * Uses the username as default, the preferredUsername as fallback. If both are missing, shows the user ID. Or 'Unknown' if nothing works.
 */

// Get the display name for a userId using the userMap
export function formatUserDisplayName(
  userMap: Record<number, User>,
  userId?: number | null,
  fallback?: string,
): string {
  if (userId) {
    const fetchedUser = userMap[userId];
    if (fetchedUser) {
      return fetchedUser.username ?? fetchedUser.preferredUsername ?? `User ${fetchedUser.id}`;
    }
    return `User ${userId}`;
  }
  return fallback ?? 'Unknown';
}

// Hook wrapper for convenience inside React components
export function useUserDisplayName(userId?: number | null, fallback?: string): string {
  const { userMap } = useUsers();
  return formatUserDisplayName(userMap, userId, fallback);
}

/**
 * Checks if the user has any role of the provided list.
 *
 * @param user current user
 * @param roles list of roles of which the user should have at least one
 *
 * @returns `true` if the user has at least one of the provided roles, `false` otherwise.
 */
export function hasAnyRole(user: User | null, roles: UserRole[]): boolean {
  if (!user?.roles) return false;
  return roles.some((role) => user.roles!.includes(role));
}
