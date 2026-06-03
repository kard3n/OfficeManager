import React, { useState } from 'react';
import { message } from 'antd';
import { useTranslation } from 'react-i18next';
import ParkingHeader from '@/features/parking/components/ParkingHeader';
import ParkingTiles from '@/features/parking/components/ParkingTiles';
import ReservationCalendar from '@/features/parking/components/ReservationCalendar';
import ReservationListForDate from '@/features/parking/components/ReservationListForDate';
import ParkingReserveModal from '@/features/parking/components/ParkingReserveModal';
import ConfirmCancelModal from '@/features/parking/components/ConfirmCancel';
import styles from '@/features/parking/Parking.module.css';
import { toIsoDate, extractDateIso } from '@/common/utils/dateUtils';
import {
  getSpaces,
  getReservations,
  getActivePersonalReservations,
  createReservation,
  deleteReservation,
  deleteWaitingQueueEntry,
} from '@/features/parking/api';
import { useAuth } from '@/auth/useAuth';
import type { ParkingReservationDto, ParkingWaitingQueueEntryDto } from '@/features/parking/types';

/**
 * ParkingPage
 *
 * Top-level page component for the Parking feature. Responsible for
 * - holding local state for the current user's reservations and waiting list entries
 * - wiring child components together (tiles, calendar, reservation list, reserve modal)
 * - providing action handlers (reserve, join waiting, cancel)
 */

const ParkingPage: React.FC = () => {
  const [userReservations, setUserReservations] = useState<ParkingReservationDto[]>([]);
  const [userWaitingEntries, setUserWaitingEntries] = useState<ParkingWaitingQueueEntryDto[]>([]);
  const [reserveOpen, setReserveOpen] = useState(false);
  const [totalSpaces, setTotalSpaces] = useState<number | null>(null);
  const [availableToday, setAvailableToday] = useState<number | null>(null);
  const [calendarRefreshKey, setCalendarRefreshKey] = React.useState(0);
  const [reservationsForSelected, setReservationsForSelected] = useState<ParkingReservationDto[]>(
    [],
  );
  const [waitingForSelected, setWaitingForSelected] = useState<ParkingWaitingQueueEntryDto[]>([]);
  const { t } = useTranslation();
  const { user } = useAuth();
  const currentUserId = user?.id ?? null;

  // Refresh all relevant data: total spaces, today's availability
  const refreshAll = async (dateIso?: string) => {
    const sp = await getSpaces();
    if (sp !== null) setTotalSpaces(sp);
    const ReservationsSelectedDay = await getReservations(dateIso ?? todayIso);
    const count = ReservationsSelectedDay?.reservations.length ?? 0;
    if (sp !== null) setAvailableToday(Math.max(0, sp - count));

    const active = await getActivePersonalReservations();
    if (active) {
      const mapped = active.reservations.map((e: ParkingReservationDto) => ({
        id: e.id,
        userId: e.userId,
        date: e.date,
      }));
      const mappedWaiting = active.waitingQueue.map((e: ParkingWaitingQueueEntryDto) => ({
        id: e.id,
        userId: e.userId,
        date: e.date,
      }));
      setUserReservations(mapped);
      setUserWaitingEntries(mappedWaiting);
    }
    // refresh selected-date lists
    if (selectedDateIso) {
      const res = await getReservations(selectedDateIso);
      if (res) {
        const mapRes = res.reservations.map((e: ParkingReservationDto) => ({
          id: e.id,
          userId: e.userId,
          date: e.date,
        }));
        const mapWait = res.waitingQueue.map((e: ParkingWaitingQueueEntryDto) => ({
          id: e.id,
          userId: e.userId,
          date: e.date,
        }));
        setReservationsForSelected(mapRes);
        setWaitingForSelected(mapWait);
      }
    }
  };

  // API Call: Make reservation
  const handleAddReservation = async (dateIso: string) => {
    const res = await createReservation(dateIso);
    if (res) {
      message.success(
        res.isReservation
          ? t('parking.reserveSuccessMessage')
          : t('parking.reserveWaitingSuccessMessage'),
      );
      await refreshAll(dateIso);
      setCalendarRefreshKey((s) => s + 1);
    } else {
      message.error(t('parking.reserveError'));
    }
  };

  // API Call: cancel reservation
  const handleCancelReservationByDate = async (dateIso: string) => {
    // find reservation id for current user on that date
    const myRes = userReservations.find((r) => extractDateIso(r.date) === dateIso);
    if (!myRes || !myRes.id) {
      message.error(t('parking.cancelFailed'));
      return;
    }
    const res = await deleteReservation(Number(myRes.id));
    if (res) {
      message.success(t('parking.cancelledMessage'));
      await refreshAll(dateIso);
      setCalendarRefreshKey((s) => s + 1);
    } else {
      message.error(t('parking.cancelFailed'));
    }
  };

  // API Call: cancel waiting list reservation
  const handleCancelWaitingByDate = async (dateIso: string) => {
    // find waiting entry id for current user on that date
    const myWait = userWaitingEntries.find(
      (w) => extractDateIso(w.date) === dateIso && (w.userId ?? -1) === currentUserId,
    );
    if (!myWait || !myWait.id) {
      message.error(t('parking.cancelFailed'));
      return;
    }
    const res = await deleteWaitingQueueEntry(Number(myWait.id));
    if (res) {
      message.success(t('parking.cancelledMessage'));
      await refreshAll(dateIso);
      setCalendarRefreshKey((s) => s + 1);
    } else {
      message.error(t('parking.cancelFailed'));
    }
  };

  const todayIso = toIsoDate(new Date());
  // Check whether the user has a reservation for today
  const hasToday = userReservations.some((r) => extractDateIso(r.date) === todayIso);

  // Selected date ISO used by the reservation list tile and the reserve modal.
  // Defaults to today so the page opens with today's overview.
  const [selectedDateIso, setSelectedDateIso] = React.useState<string>(todayIso);
  // initial date used when opening the reserve modal (separate from the
  // selected date shown in the ReservationListForDate panel)
  const [modalInitialDateIso, setModalInitialDateIso] = React.useState<string | undefined>(
    undefined,
  );

  // Modal for confirming cancellation of a reservation or waiting list entry
  const [cancelModalOpen, setCancelModalOpen] = React.useState(false);
  const [cancelModalDateIso, setCancelModalDateIso] = React.useState<string | null>(null);
  const [cancelModalType, setCancelModalType] = React.useState<'reservation' | 'waiting'>(
    'reservation',
  );
  const openCancelModal = (dateIso: string, type: 'reservation' | 'waiting' = 'reservation') => {
    setCancelModalDateIso(dateIso);
    setCancelModalType(type);
    setReserveOpen(false);
    setModalInitialDateIso(undefined);
    setCancelModalOpen(true);
  };

  // Load initial data: total spaces and current user's active reservations
  React.useEffect(() => {
    (async () => {
      const sp = await getSpaces();
      if (sp !== null) setTotalSpaces(sp);

      const active = await getActivePersonalReservations();
      if (active) {
        // map backend entries (userId) to local shape with minimal user object
        const mapped = active.reservations.map((e: ParkingReservationDto) => ({
          id: e.id,
          userId: e.userId,
          date: e.date,
        }));
        const mappedWaiting = active.waitingQueue.map((e: ParkingWaitingQueueEntryDto) => ({
          id: e.id,
          userId: e.userId,
          date: e.date,
        }));
        setUserReservations(mapped);
        setUserWaitingEntries(mappedWaiting);
      }

      // fetch availability for today
      if (sp !== null) {
        const forToday = await getReservations(todayIso);
        const count = forToday?.reservations.length ?? 0;
        setAvailableToday(Math.max(0, sp - count));
      }
    })();
  }, [todayIso]);

  // Whenever selected date changes, load reservations + waiting for that date
  React.useEffect(() => {
    (async () => {
      if (!selectedDateIso) return;
      const res = await getReservations(selectedDateIso);
      if (res) {
        const mapRes = res.reservations.map((e: ParkingReservationDto) => ({
          id: e.id,
          userId: e.userId,
          date: e.date,
        }));
        const mapWait = res.waitingQueue.map((e: ParkingWaitingQueueEntryDto) => ({
          id: e.id,
          userId: e.userId,
          date: e.date,
        }));
        setReservationsForSelected(mapRes);
        setWaitingForSelected(mapWait);
      } else {
        setReservationsForSelected([]);
        setWaitingForSelected([]);
      }
    })();
  }, [selectedDateIso]);

  // Parking page layout
  return (
    <div className={styles.container}>
      {/* Header with page title and reserve button */}
      <ParkingHeader onOpenReserve={() => setReserveOpen(true)} />

      {/* Parking tiles showing todays reservation, number of places and todays availability */}
      <ParkingTiles
        hasReservationToday={hasToday}
        total={totalSpaces ?? 0}
        available={availableToday ?? 0}
      />

      <div className={styles.contentRow}>
        <div>
          {/* Reservation calendar view */}
          <ReservationCalendar
            reservations={userReservations}
            waitingEntries={userWaitingEntries}
            currentUserId={currentUserId ?? undefined}
            onOpenReserve={(iso) => {
              setModalInitialDateIso(iso);
              setReserveOpen(true);
            }}
            onRequestCancel={(iso) => openCancelModal(iso, 'reservation')}
            onRequestCancelWaiting={(iso) => openCancelModal(iso, 'waiting')}
            refreshKey={calendarRefreshKey}
          />
        </div>
        <div>
          {/* Reservations of a specific date */}
          <ReservationListForDate
            selectedDateIso={selectedDateIso}
            onDateChange={(iso) => setSelectedDateIso(iso)}
            reservations={reservationsForSelected}
            waiting={waitingForSelected}
          />
        </div>
      </div>

      {/* Modal for making a new reservation, joining the waiting list or cancelling reservations */}
      <ParkingReserveModal
        open={reserveOpen}
        onClose={() => {
          setReserveOpen(false);
          setModalInitialDateIso(undefined);
        }}
        totalSpaces={totalSpaces ?? 0}
        onReserve={handleAddReservation}
        waitingEntries={waitingForSelected}
        currentUserId={currentUserId ?? undefined}
        initialDateIso={modalInitialDateIso ?? selectedDateIso}
        onRequestCancel={(dateIso, type) => openCancelModal(dateIso, type)}
        onCancelReservationByDate={handleCancelReservationByDate}
        onCancelWaitingByDate={handleCancelWaitingByDate}
      />

      {/* Modal for confirming cancellation */}
      {cancelModalDateIso && (
        <ConfirmCancelModal
          open={cancelModalOpen}
          dateIso={cancelModalDateIso}
          onOk={async () => {
            if (!cancelModalDateIso) return;
            if (cancelModalType === 'reservation') {
              await handleCancelReservationByDate(cancelModalDateIso);
            } else {
              await handleCancelWaitingByDate(cancelModalDateIso);
            }
            setCancelModalOpen(false);
            setCancelModalDateIso(null);
          }}
          onClose={() => {
            setCancelModalOpen(false);
            setCancelModalDateIso(null);
          }}
        />
      )}
    </div>
  );
};

export default ParkingPage;
