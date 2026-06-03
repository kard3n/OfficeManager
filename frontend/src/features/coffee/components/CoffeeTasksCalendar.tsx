import React, { useMemo, useState, useEffect } from 'react';
import { Button, Flex } from 'antd';
import logger from '@/common/logger';
import { useTranslation } from 'react-i18next';
import commonStyles from '@/common/components/CommonComponents.module.css';
import styles from '@/features/coffee/Coffee.module.css';
import type { CoffeeTaskDto } from '@/features/coffee/types';
import { ChevronLeft, ChevronRight, RefreshCcw, Shuffle } from 'lucide-react';
import LabeledCard from '@/common/components/LabeledCard';
import { getCoffeeTasksInRange } from '@/features/coffee/api';
import { toIsoDate, extractDateIso } from '@/common/utils/dateUtils';
import UserDisplay from '@/common/components/UserDisplay';
import { usePermissions } from '@/common/hooks/usePermissions.ts';

/**
 * CoffeeTasksCalendar
 *
 * Renders a month calendar view showing coffee cleaning task assignments.
 * Each day displays which user (by userId) is assigned the cleaning task.
 * When user clicks a day, it delegates actions back to the parent via callback.
 *
 * Props:
 * - `onRequestTaskSwitch`: callback when user clicks a date (dateIso, hasOwnTask)
 * - `onSwitchButtonClick`: callback when "Tausch anfragen" button is clicked
 * - `onRecalculate`: callback when "Neu mischen" button is clicked
 * - `currentUserId` (optional): numeric id of the current user (for highlighting own tasks)
 * - `refreshKey` (optional): external refresh trigger
 */
interface Props {
  onRequestTaskSwitch: (dateIso: string, hasOwnTask: boolean) => void;
  onSwitchButtonClick: () => void;
  onRecalculate: () => void;
  currentUserId?: number;
  refreshKey?: number;
}

// Helper functions for date manipulation
const startOfMonth = (date: Date) => new Date(date.getFullYear(), date.getMonth(), 1);
const addMonths = (date: Date, n: number) => new Date(date.getFullYear(), date.getMonth() + n, 1);

/**
 * Build a matrix of Date objects representing the calendar view for the month containing `base`.
 * Only includes weekdays (Mon-Fri), no Saturday/Sunday.
 */
const getMonthMatrix = (base: Date) => {
  const year = base.getFullYear();
  const month = base.getMonth();
  const first = new Date(year, month, 1);

  const matrix: Date[][] = [];
  let week: Date[] = [];

  // Shift back to the Monday of the week containing the 1st
  const startDay = new Date(first);
  const shiftToMonday = (first.getDay() + 6) % 7; // Make Monday first day (Mon: 6 =>0, ..., Sun: 0 => 6)
  startDay.setDate(first.getDate() - shiftToMonday);

  // Fill weeks with only weekdays (Mon-Fri)
  for (let i = 0; i < 42; i++) {
    const d = new Date(startDay);
    d.setDate(startDay.getDate() + i);
    const dayOfWeek = d.getDay();
    if (dayOfWeek !== 0 && dayOfWeek !== 6) {
      week.push(d);
      if (week.length === 5) {
        matrix.push(week);
        week = [];
      }
    }
  }
  // Push remaining days if any
  if (week.length > 0) {
    matrix.push(week);
  }
  return matrix;
};

// Coffee Tasks Calendar UI Component
const CoffeeTasksCalendar: React.FC<Props> = ({
  onRequestTaskSwitch,
  onSwitchButtonClick,
  onRecalculate,
  currentUserId,
  refreshKey,
}) => {
  const { t } = useTranslation();
  const { isAdmin } = usePermissions();

  const todayIso = toIsoDate(new Date());

  // currently displayed month state (keeps date at start of month)
  const [currentMonth, setCurrentMonth] = useState<Date>(startOfMonth(new Date()));
  // matrix of Date objects for the visible calendar month (6 weeks, enough to cover any month)
  const monthMatrix = useMemo(() => getMonthMatrix(currentMonth), [currentMonth]);

  // Store coffee tasks fetched for the visible month
  const [coffeeTasks, setCoffeeTasks] = useState<CoffeeTaskDto[]>([]);

  // Memoized map of coffee tasks by date for efficient lookup
  const tasksByDate = useMemo(() => {
    const map = new Map<string, CoffeeTaskDto>();
    (coffeeTasks || []).forEach((task) => {
      const iso = extractDateIso(task.date);
      map.set(iso, task);
    });
    return map;
  }, [coffeeTasks]);

  // When the visible month changes, fetch coffee tasks for the entire month range
  useEffect(() => {
    let mounted = true;
    const dates = monthMatrix.flat().map((d) => toIsoDate(d));
    const uniq = Array.from(new Set(dates)).sort();
    if (uniq.length === 0) return;

    const startDate = uniq[0];
    const endDate = uniq[uniq.length - 1];

    (async () => {
      // Fetch coffee tasks for the entire month
      try {
        const tasks = await getCoffeeTasksInRange(startDate, endDate);
        if (!mounted) return;

        if (tasks) {
          setCoffeeTasks(tasks);
        } else {
          setCoffeeTasks([]);
        }
      } catch (err) {
        logger.error('CoffeeTasksCalendar: getCoffeeTasksInRange failed', err);
        setCoffeeTasks([]);
      }
    })();

    return () => {
      mounted = false;
    };
  }, [monthMatrix, refreshKey]);

  // Render the calendar UI
  return (
    <LabeledCard
      title={t('coffee.TasksCalendar.title')}
      subtitle={t('coffee.TasksCalendar.subtitle')}
      headerExtra={
        <Flex wrap gap={8} justify="flex-end">
          {isAdmin && (
            <Button icon={<Shuffle size={14} />} onClick={() => onRecalculate()}>
              {t('coffee.recalculate')}
            </Button>
          )}
          <Button
            className={commonStyles.mutedButton}
            icon={<RefreshCcw size={14} />}
            onClick={() => onSwitchButtonClick()}
          >
            {t('coffee.requestTaskSwitch')}
          </Button>
        </Flex>
      }
    >
      {/* Calendar header with month navigation */}
      <div className={styles.calendarHeader}>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <Button
            type="text"
            icon={<ChevronLeft size={16} />}
            onClick={() => setCurrentMonth(addMonths(currentMonth, -1))}
          />
          <div style={{ fontWeight: 600 }}>
            {currentMonth.toLocaleString(undefined, {
              month: 'long',
              year: 'numeric',
            })}
          </div>
          <Button
            type="text"
            icon={<ChevronRight size={16} />}
            onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
          />
        </div>
      </div>

      <div className={styles.calendarGrid}>
        {/* Weekday labels row (Mon-Fri only) */}
        <div className={styles.weekdayRow}>
          {(() => {
            const wk = t('parking.calendar.weekdays', {
              returnObjects: true,
            }) as string[] | undefined;
            const fullLabels =
              wk && wk.length === 7 ? wk : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
            // Show only Mon-Fri
            const labels = fullLabels.slice(0, 5);
            return labels.map((d) => (
              <div key={d} className={styles.weekdayCell}>
                {d}
              </div>
            ));
          })()}
        </div>

        {/* Calendar day cells */}
        {monthMatrix.map((week, wi) => (
          <div key={`week-${wi}`} className={styles.weekRow}>
            {week.map((day) => {
              const iso = toIsoDate(day);
              const isCurrentMonth = day.getMonth() === currentMonth.getMonth();
              const isToday = iso === todayIso; // today's label gets a gray shadow
              const isPast = iso < todayIso; // day is in the past

              // Get coffee task for this date (should be only one per day)
              const taskForDay = tasksByDate.get(iso) || undefined;
              // Check if current user has the task -> if so day cell has green background
              const userHasTask = !isPast && taskForDay?.userId === Number(currentUserId);
              const colorClass = userHasTask ? styles.dayCellOwnTask : '';

              return (
                <button
                  key={iso}
                  className={[
                    styles.dayCell,
                    colorClass,
                    !isCurrentMonth ? styles.dayCellMuted : '',
                    isToday ? styles.todayCell : '',
                  ].join(' ')}
                  onClick={() => !isPast && onRequestTaskSwitch(iso, userHasTask)}
                  disabled={isPast || !taskForDay} // disable past days and days without tasks
                  style={isPast || !taskForDay ? { cursor: 'not-allowed' } : undefined}
                >
                  <div
                    className={[
                      styles.dayNumber,
                      !isCurrentMonth ? styles.dayNumberMuted : '',
                    ].join(' ')}
                  >
                    {day.getDate()}
                  </div>
                  {/* Task person (userId) */}
                  {taskForDay && !isPast ? (
                    <div className={styles.dayTaskPersonName}>
                      <UserDisplay userId={taskForDay.userId} />
                    </div>
                  ) : null}
                </button>
              );
            })}
          </div>
        ))}
      </div>

      {/* Calendar legend */}
      <div className={styles.calendarLegend}>
        <div className={styles.legendItem}>
          <span className={`${styles.dot} ${styles.dotGreen}`} />
          {t('coffee.calendar.yourTaskLegend')}
        </div>
      </div>
    </LabeledCard>
  );
};

export default CoffeeTasksCalendar;
