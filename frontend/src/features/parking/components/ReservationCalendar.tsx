import React, { useMemo, useState, useEffect } from 'react';
import { Button } from 'antd';
import logger from '@/common/logger';
import { useTranslation } from 'react-i18next';
import styles from '@/features/parking/Parking.module.css';
import type { ParkingReservationDto, ParkingWaitingQueueEntryDto } from '@/features/parking/types';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import LabeledCard from '@/common/components/LabeledCard';
import { getSpaces, getReservationCountInRange } from '@/features/parking/api';
import { toIsoDate, extractDateIso } from '@/common/utils/dateUtils';

/**
 * ReservationList
 *
 * Renders a month calendar view showing reservation and waiting-list days.
 * When click on a day it delegates actions (open reserve modal,
 * request cancel, request cancel waiting) back to the parent via callbacks.
 *
 * Props:
 * - `reservations`: list of reservation DTOs (may contain entries across dates)
 * - `waitingEntries` (optional): list of waiting queue DTOs
 * - `onOpenReserve` (optional): called with ISO date when user clicks an empty day
 * - `onRequestCancel` (optional): called when user clicks a day where they have a reservation
 * - `onRequestCancelWaiting` (optional): called when user clicks a day where they are on the waiting list
 * - `currentUserId` (optional): numeric id of the current user used to detect ownership
 */
interface Props {
  reservations: ParkingReservationDto[];
  waitingEntries?: ParkingWaitingQueueEntryDto[];
  onOpenReserve?: (dateIso: string) => void;
  onRequestCancel?: (dateIso: string) => void;
  onRequestCancelWaiting?: (dateIso: string) => void;
  currentUserId?: number;
  refreshKey?: number;
}

// Helper functions for date manipulation
const startOfMonth = (date: Date) => new Date(date.getFullYear(), date.getMonth(), 1);
const addMonths = (date: Date, n: number) => new Date(date.getFullYear(), date.getMonth() + n, 1);

/**
 * Build a 6x7 matrix of Date objects representing the calendar view for the month containing `base`.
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

  // Fill 6 weeks * 7 days (enough for one month, event if it starts on a Sunday)
  for (let i = 0; i < 42; i++) {
    const d = new Date(startDay);
    d.setDate(startDay.getDate() + i);
    week.push(d);
    if (week.length === 7) {
      matrix.push(week);
      week = [];
    }
  }
  return matrix;
};

type Entry = { user?: { id?: number }; userId?: number };

// Reservation Calendar UI Component
const ReservationCalendar: React.FC<Props> = ({
  reservations,
  waitingEntries = [],
  onOpenReserve,
  onRequestCancel,
  onRequestCancelWaiting,
  currentUserId,
  refreshKey,
}) => {
  const { t } = useTranslation();

  const todayIso = toIsoDate(new Date());

  // currently displayed month state (keeps date at start of month)
  const [currentMonth, setCurrentMonth] = useState<Date>(startOfMonth(new Date()));
  // matrix of Date objects for the visible calendar month (6 weeks, enough to cover any month)
  const monthMatrix = useMemo(() => getMonthMatrix(currentMonth), [currentMonth]);

  // Memoized maps of reservations/waiting entries by date for efficient lookup
  const propReservationsByDate = useMemo(() => {
    const map = new Map<string, ParkingReservationDto[]>();
    (reservations || []).forEach((r) => {
      const iso = extractDateIso(r.date);
      const arr = map.get(iso) || [];
      arr.push(r);
      map.set(iso, arr);
    });
    return map;
  }, [reservations]);
  const propWaitingByDate = useMemo(() => {
    const map = new Map<string, ParkingWaitingQueueEntryDto[]>();
    (waitingEntries || []).forEach((w) => {
      const iso = extractDateIso(w.date);
      const arr = map.get(iso) || [];
      arr.push(w);
      map.set(iso, arr);
    });
    return map;
  }, [waitingEntries]);

  // Total number of parking spaces
  const [totalSpaces, setTotalSpaces] = useState<number | null>(null);
  // Store reservation counts per date for efficient calendar rendering
  const [reservationCounts, setReservationCounts] = useState<Map<string, number>>(new Map());

  // When the visible month changes, fetch reservation counts for the entire month range
  useEffect(() => {
    let mounted = true;
    const dates = monthMatrix.flat().map((d) => toIsoDate(d));
    const uniq = Array.from(new Set(dates)).sort();
    if (uniq.length === 0) return;

    const startDate = uniq[0];
    const endDate = uniq[uniq.length - 1];

    (async () => {
      // Fetch total spaces for occupancy display
      try {
        const sp = await getSpaces();
        if (mounted && sp != null) setTotalSpaces(sp);
      } catch (e) {
        logger.error('ReservationCalendar: getSpaces failed', e);
      }

      // Fetch reservation counts for the enzire month
      try {
        const counts = await getReservationCountInRange(startDate, endDate);
        if (!mounted) return;

        if (counts) {
          const countMap = new Map<string, number>();
          Object.entries(counts).forEach(([dateIso, count]) => {
            countMap.set(dateIso, count);
          });
          setReservationCounts(countMap);
        } else {
          setReservationCounts(new Map());
        }
      } catch (err) {
        logger.error('ReservationCalendar: getReservationCountInRange failed', err);
        setReservationCounts(new Map());
      }
    })();

    return () => {
      mounted = false;
    };
  }, [monthMatrix, refreshKey]);

  /**
   *
   * openDayModal
   *
   * Decide what to do when the user clicks a calendar day:
   * - if the current user already has a reservation for that date -> request cancel
   * - else if the current user is on the waiting list for that date -> request cancel waiting
   * - otherwise -> open the reserve modal (parent responsibility)
   *
   * The function looks up per-date lists using the memoized maps above and then
   * checks ownership by comparing `currentUserId`.
   */
  const openDayModal = (date: Date) => {
    const iso = toIsoDate(date);
    const resForDate = propReservationsByDate.get(iso) || [];
    const waitForDate = propWaitingByDate.get(iso) || [];

    const getEntryUserId = (e: Entry) => e?.user?.id ?? e?.userId ?? -1;
    const userHasRes = resForDate.some((r) => getEntryUserId(r as Entry) === Number(currentUserId));
    const userOnWait = waitForDate.some(
      (w) => getEntryUserId(w as Entry) === Number(currentUserId),
    );

    // User has a reservation for this date -> request cancel
    if (userHasRes) {
      if (onRequestCancel) onRequestCancel(iso);
      return;
    }

    // User is on the waiting list for this date -> request cancel waiting
    if (userOnWait) {
      if (onRequestCancelWaiting) onRequestCancelWaiting(iso);
      return;
    }

    // otherwise ask parent to open the reservation modal for this date
    if (onOpenReserve) onOpenReserve(iso);
  };

  // Render the calendar UI
  return (
    <LabeledCard
      title={t('parking.myReservationsTitle')}
      subtitle={t('parking.myReservationsSubtitle')}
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
        {/* Weekday labels row */}
        <div className={styles.weekdayRow}>
          {(() => {
            const wk = t('parking.calendar.weekdays', {
              returnObjects: true,
            }) as string[] | undefined;
            const labels =
              wk && wk.length === 7 ? wk : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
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

              // Use batch-fetched counts for occupancy display
              const occupied = reservationCounts.get(iso) ?? 0;
              const getEntryUserId = (e: Entry) => e?.user?.id ?? e?.userId ?? -1;
              // Check user's own reservations/waiting from props
              const userHasRes =
                !isPast &&
                (propReservationsByDate.get(iso) || []).some(
                  (r) => getEntryUserId(r) === Number(currentUserId),
                );
              const userOnWait =
                !isPast &&
                (propWaitingByDate.get(iso) || []).some(
                  (w) => getEntryUserId(w) === Number(currentUserId),
                );
              const isFull =
                !isPast && typeof totalSpaces === 'number' ? occupied >= totalSpaces : false;
              const colorClass = userHasRes
                ? styles.dayCellReserved
                : userOnWait
                  ? styles.dayCellWaiting
                  : isFull
                    ? styles.dayCellFull
                    : '';
              return (
                <button
                  key={iso}
                  className={[
                    styles.dayCell,
                    colorClass,
                    !isCurrentMonth ? styles.dayCellMuted : '',
                    isToday ? styles.todayCell : '',
                  ].join(' ')}
                  onClick={() => openDayModal(day)}
                  disabled={isPast} // disable past days and days without tasks
                  style={isPast ? { cursor: 'not-allowed' } : undefined}
                >
                  <div
                    className={[
                      styles.dayNumber,
                      !isCurrentMonth ? styles.dayNumberMuted : '',
                    ].join(' ')}
                  >
                    {day.getDate()}
                  </div>
                  {/* occupancy text: reserved/total; red if neutral and full */}
                  {typeof totalSpaces === 'number' && !isPast
                    ? (() => {
                        const cls =
                          !userHasRes && !userOnWait && isFull
                            ? styles.dayOccupancyFull
                            : styles.dayOccupancy;
                        const text = isFull
                          ? t('parking.calendar.legend.full')
                          : `${occupied}/${totalSpaces}`;
                        return <div className={cls}>{text}</div>;
                      })()
                    : null}
                </button>
              );
            })}
          </div>
        ))}
      </div>

      {/* Calendar legend */}
      <div className={styles.calendarLegend}>
        <div className={styles.legendItem}>
          <span className={`${styles.dot} ${styles.dotGreen}`} />{' '}
          {t('parking.calendar.legend.reserved')}
        </div>
        <div className={styles.legendItem}>
          <span className={`${styles.dot} ${styles.dotBlue}`} />{' '}
          {t('parking.calendar.legend.waiting')}
        </div>
        <div className={styles.legendItem}>
          <span className={`${styles.dot} ${styles.dotRed}`} /> {t('parking.calendar.legend.full')}
        </div>
      </div>
    </LabeledCard>
  );
};

export default ReservationCalendar;
