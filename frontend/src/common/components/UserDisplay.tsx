import { useUserDisplayName } from '@/common/utils/userUtils';

/**
 * Display the name of a user given their ID, using the global user cache.
 */

interface Props {
  userId?: number | null;
  fallback?: string;
}

export default function UserDisplay({ userId, fallback }: Props) {
  return <span>{useUserDisplayName(userId, fallback)}</span>;
}
