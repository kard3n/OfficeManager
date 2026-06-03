import DashboardHeader from '@/features/dashboard/components/DashboardHeader.tsx';
import DashboardTiles from '@/features/dashboard/components/DashboardTiles.tsx';
import NextReservations from '@/features/dashboard/components/NextReservations.tsx';
import NextActivities from '@/features/dashboard/components/NextActivities.tsx';
import PendingRequests from '@/features/dashboard/components/PendingRequests.tsx';
import styles from '@/features/dashboard/Dashboard.module.css';
import { useAuth } from '@/auth/useAuth';

/**
 * DashboardPage
 *
 * Top-level page component for the Dashboard. Responsible for
 * - wiring child components together (tiles, cards)
 */

const DashboardPage = () => {
  const { user } = useAuth();
  const currentUserId = user?.id ?? null;

  // Dashboard layout
  return (
    <div className={styles.container}>
      {/* Header with page title and reserve button */}
      <DashboardHeader />

      {/* Parking tiles showing todays reservation, number of places and todays availability */}
      <DashboardTiles currentUserId={currentUserId ?? undefined} />

      <div className={styles.contentRow}>
        {/* Reservation calendar view */}
        <NextReservations />

        {/* Reservations of a specific date */}
        <NextActivities currentUserId={currentUserId ?? undefined} />
      </div>

      {/* Pending requests: outgoing (always) and incoming (desktop only) */}
      <div className={styles.contentRow}>
        <PendingRequests currentUserId={currentUserId ?? undefined} />
      </div>
    </div>
  );
};

export default DashboardPage;
