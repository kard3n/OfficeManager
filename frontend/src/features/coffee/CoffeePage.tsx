import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import PageHeader from '@/common/components/PageHeader';
import CoffeeTasksCalendar from '@/features/coffee/components/CoffeeTasksCalendar';
import CoffeeTaskSwitchModal from '@/features/coffee/components/CoffeeTaskSwitchModal';
import styles from '@/features/coffee/Coffee.module.css';
import { useAuth } from '@/auth/useAuth';
import CoffeeTiles from './components/CoffeeTiles';
import { toIsoDate, fromIsoDate } from '@/common/utils/dateUtils';
import { getCoffeeTasksInRange, getCoffeeDrinkers } from '@/features/coffee/api';
import type { CoffeeTaskDto } from '@/features/coffee/types';
import CoffeeTasksRecalculateModal from '@/features/coffee/components/CoffeeTasksRecalculateModal.tsx';

/**
 * CoffeePage.tsx
 *
 * Top-level page component for the Coffee feature. Responsible for
 * - Showing calendar view of coffee cleaning duties
 * - Allowing to make change request for coffee cleaning duties
 */

const CoffeePage: React.FC = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const currentUserId = user?.id ?? null;

  const [todaysCoffeeResponsibleId, setTodaysCoffeeResponsibleId] = useState<number | null>(null);
  const [nextCoffeeTask, setNextCoffeeTask] = useState<number | null>(null);
  const [numCoffeeDrinkers, setNumCoffeeDrinkers] = useState<number>(0);
  const [switchModalOpen, setSwitchModalOpen] = useState(false);
  const [preselectedOwnDate, setPreselectedOwnDate] = useState<string | null>(null);
  const [preselectedSwapDate, setPreselectedSwapDate] = useState<string | null>(null);
  const [recalculateModalOpen, setRecalculateModalOpen] = useState(false);
  const [coffeeTasksData, setCoffeeTasksData] = useState<CoffeeTaskDto[]>([]);
  const [refreshKey, setRefreshKey] = useState(0);

  // number of coffee drinkers
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await getCoffeeDrinkers();
        if (!mounted) return;
        setNumCoffeeDrinkers(res ? res.length : 0);
      } catch {
        if (mounted) setNumCoffeeDrinkers(0);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  // Fetch coffee tasks for today + 4 weeks to compute today's responsible and next own task
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const today = new Date();
        const startIso = toIsoDate(today);
        const endDate = new Date(today.getTime() + 4 * 7 * 24 * 60 * 60 * 1000);
        const endIso = toIsoDate(endDate);
        const tasks = await getCoffeeTasksInRange(startIso, endIso);
        if (!mounted || !tasks) return;

        setCoffeeTasksData(tasks);

        // normalize and sort by date
        const byIso = tasks.map((t) => ({ ...t, iso: t.date ? String(t.date).slice(0, 10) : '' }));
        byIso.sort((a, b) => a.iso.localeCompare(b.iso));

        // today's responsible
        const todayTask = byIso.find((t) => t.iso === startIso);
        setTodaysCoffeeResponsibleId(todayTask ? Number(todayTask.userId) : null);

        // next own task (including today)
        if (currentUserId != null) {
          const own = byIso.find(
            (t) => Number(t.userId) === Number(currentUserId) && t.iso >= startIso,
          );
          if (own) {
            const days = Math.round(
              (fromIsoDate(own.iso).getTime() - new Date(startIso).getTime()) /
                (24 * 60 * 60 * 1000),
            );
            setNextCoffeeTask(days);
          } else {
            setNextCoffeeTask(null);
          }
        } else {
          setNextCoffeeTask(null);
        }
      } catch {
        // keep defaults on error
        setTodaysCoffeeResponsibleId(null);
        setNextCoffeeTask(null);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [currentUserId, refreshKey]);

  // Coffee page layout
  return (
    <div className={styles.container}>
      {/* Header with page title and reserve button */}
      <PageHeader title={t('coffee.title')} subtitle={t('coffee.subtitle')} />

      <CoffeeTiles
        todaysCoffeeTaskResponsibleId={todaysCoffeeResponsibleId}
        currentUserId={currentUserId ?? undefined}
        nextCoffeeTask={nextCoffeeTask}
        numCoffeeDrinkers={numCoffeeDrinkers}
      />

      {/* Calendar showing coffee tasks and allowing task switch requests */}
      <CoffeeTasksCalendar
        currentUserId={currentUserId ?? undefined}
        refreshKey={refreshKey}
        onRequestTaskSwitch={(dateIso: string, hasOwnTask: boolean) => {
          setPreselectedOwnDate(null);
          setPreselectedSwapDate(null);
          if (hasOwnTask) {
            // User clicked on own date
            setPreselectedOwnDate(dateIso);
          } else {
            // User clicked on other date
            setPreselectedSwapDate(dateIso);
          }
          setSwitchModalOpen(true);
        }}
        onSwitchButtonClick={() => {
          // Header button clicked - no preselection
          setPreselectedOwnDate(null);
          setPreselectedSwapDate(null);
          setSwitchModalOpen(true);
        }}
        onRecalculate={() => {
          setRecalculateModalOpen(true);
        }}
      />

      <CoffeeTaskSwitchModal
        open={switchModalOpen}
        currentUserId={currentUserId ?? undefined}
        coffeeTasksData={coffeeTasksData}
        preselectedOwnDate={preselectedOwnDate}
        preselectedSwapDate={preselectedSwapDate}
        onClose={() => setSwitchModalOpen(false)}
        onSuccess={() => {
          setRefreshKey((k) => k + 1);
        }}
      />

      <CoffeeTasksRecalculateModal
        open={recalculateModalOpen}
        onClose={() => setRecalculateModalOpen(false)}
        onSuccess={() => {
          setRefreshKey((k) => k + 1);
        }}
      />
    </div>
  );
};

export default CoffeePage;
