import React, { useCallback, useEffect, useMemo, useState } from 'react';
import RoomsHeader from '@/features/rooms/components/RoomsHeader.tsx';
import styles from '@/features/rooms/Rooms.module.css';
import dayjs, { type Dayjs } from 'dayjs';
import type {
  RoomReservationDraft,
  Room,
  RoomReservation,
  RoomReservationCreateDto,
  RoomReservationStatus,
} from '@/features/rooms/types.ts';
import {
  createRoomReservation,
  deleteReservation,
  fetchRoomReservations,
  fetchRooms,
} from '@/features/rooms/api.ts';
import { message } from 'antd';
import { useTranslation } from 'react-i18next';
import {
  getReservationStatusMap,
  mapReservationsToDailyOccupancy,
  mapReservationsToHourlyOccupancy,
} from '@/features/rooms/util/occupancyMapper.ts';
import CreateReservationModal from '@/features/rooms/components/CreateReservationModal.tsx';
import { generateSlots } from '@/features/rooms/util/timeSlots.ts';
import OccupancyCard from '@/features/rooms/components/OccupancyCard.tsx';
import { useIsMobile } from '@/common/hooks/useIsMobile.tsx';
import CompactRoomListCard from '@/features/rooms/components/CompactRoomListCard.tsx';
import RoomReservationDetailModal from '@/features/rooms/components/RoomReservationDetailModal.tsx';

/**
 * RoomsPage
 *
 * Top-level page component for the Rooms feature. Responsible for
 * - holding local state for the reservations for the selected date
 * - wiring child components together (occupancy card, compact list, reserve modal)
 * - providing action handlers (reserve, cancel)
 */
const RoomsPage: React.FC = () => {
  const { t } = useTranslation();
  const isMobile = useIsMobile();
  const [messageApi, contextHolder] = message.useMessage();
  const [date, setDate] = useState(dayjs());
  const [rooms, setRooms] = useState<Room[]>([]);
  const [reservations, setReservations] = useState<RoomReservation[]>([]);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [createModalDraft, setCreateModalDraft] = useState<RoomReservationDraft | null>(null);
  const [createModalRoomId, setCreateModalRoomId] = useState<number | null>(null);
  const [createModalDate, setCreateModalDate] = useState<dayjs.Dayjs | null>(null);
  const [createModalReservations, setCreateModalReservations] = useState<RoomReservation[]>([]);
  const [createModalLoading, setCreateModalLoading] = useState(false);
  const [loading, setLoading] = useState(false);

  const slotMinutes = useMemo(() => generateSlots(), []);
  const [weekDays, setWeekDays] = useState<Dayjs[]>([]);

  const [selectedReservation, setSelectedReservation] = useState<RoomReservation | null>(null);
  const [selectedReservationRoomName, setSelectedReservationRoomName] = useState<string | null>(
    null,
  );
  const [openDetailModal, setOpenDetailModal] = useState<boolean>(false);

  useEffect(() => {
    const startOfWeek = date.startOf('week');

    setWeekDays(Array.from({ length: 5 }).map((_, i) => startOfWeek.add(i, 'day')));
  }, [date]);

  // load data for the whole week of the selected date
  const loadData = useCallback(async () => {
    setLoading(true);
    const startOfWeek = date.startOf('week');
    const endOfWeek = startOfWeek.add(7, 'days');
    try {
      const [rooms, reservations] = await Promise.all([
        fetchRooms(),
        fetchRoomReservations(startOfWeek.format('YYYY-MM-DD'), endOfWeek.format('YYYY-MM-DD')),
      ]);

      setRooms(rooms.filter((room) => room.type !== 'OTHER'));
      setReservations(reservations);
    } catch {
      message.error(t('rooms.loadFailed'));
    } finally {
      setLoading(false);
    }
  }, [date, t]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  // load reservations needed for the modal (called when modal is opened or room or date is changed)
  const loadCreateModalReservations = useCallback(
    async (roomId: number, date: dayjs.Dayjs) => {
      setCreateModalLoading(true);
      try {
        const reservations = await fetchRoomReservations(
          date.format('YYYY-MM-DD'),
          date.format('YYYY-MM-DD'),
        );

        const filtered = reservations.filter((res) => res.roomId === roomId);
        setCreateModalReservations(filtered);
      } catch {
        message.error(t('rooms.loadFailed'));
      } finally {
        setCreateModalLoading(false);
      }
    },
    [t],
  );

  useEffect(() => {
    if (!createModalOpen || !createModalRoomId || !createModalDate) return;
    void loadCreateModalReservations(createModalRoomId, createModalDate);
  }, [createModalRoomId, createModalDate, createModalOpen, loadCreateModalReservations]);

  const hourlyOccupancyRows = useMemo(() => {
    const mapped = mapReservationsToHourlyOccupancy(
      rooms,
      reservations.filter((reservation) => reservation.date === date.format('YYYY-MM-DD')),
      slotMinutes,
      ['CONFERENCE', 'SINGLE_OFFICE'],
    );
    return mapped.sort((a, b) => a.room.name.localeCompare(b.room.name));
  }, [rooms, reservations, slotMinutes, date]);

  const dailyOccupancyRows = useMemo(() => {
    const mapped = mapReservationsToDailyOccupancy(rooms, reservations, weekDays, [
      'SINGLE_OFFICE',
      'OFFICE',
    ]);
    return mapped.sort((a, b) => a.room.name.localeCompare(b.room.name));
  }, [rooms, reservations, weekDays]);

  const reservationStatusMap: Map<number, RoomReservationStatus> = useMemo(() => {
    return getReservationStatusMap(
      rooms,
      reservations.filter((reservation) => reservation.date === date.format('YYYY-MM-DD')),
      date.isSame(dayjs(), 'day') ? dayjs() : date.startOf('day'),
    );
  }, [rooms, reservations, date]);

  // open modal with initial values based on context
  const handleCreateReservationFromDraft = (draft: RoomReservationDraft) => {
    setCreateModalDraft(draft);
    setCreateModalRoomId(draft.roomId);
    setCreateModalDate(draft.date);
    setCreateModalOpen(true);
  };

  const handleDeleteReservation = async (reservationId: number) => {
    try {
      await deleteReservation(reservationId);
      setReservations((prev) => prev.filter((reservation) => reservation.id !== reservationId));
      messageApi.success(t('rooms.reservationDetails.cancelSuccess'));
    } catch {
      messageApi.error(t('rooms.reservationDetails.cancelFailed'));
    } finally {
      setSelectedReservation(null);
      setSelectedReservationRoomName(null);
      setOpenDetailModal(false);
    }
  };

  const onSubmit = async (roomReservation: Partial<RoomReservation>) => {
    try {
      await createRoomReservation(roomReservation as RoomReservationCreateDto);
      messageApi.success(t('rooms.createReservation.createSuccess'));
    } catch {
      messageApi.error(t('rooms.createReservation.createFailed'));
    } finally {
      void loadData();
    }
  };

  return (
    <div className={styles.container}>
      {contextHolder}
      <CreateReservationModal
        open={createModalOpen}
        onClose={() => {
          setCreateModalOpen(false);
          setCreateModalReservations([]);
          setCreateModalRoomId(null);
          setCreateModalDate(null);
        }}
        rooms={rooms}
        initialDate={date}
        draft={createModalDraft}
        onRoomChange={setCreateModalRoomId}
        onDateChange={setCreateModalDate}
        reservations={createModalReservations}
        loading={createModalLoading}
        onSubmit={onSubmit}
      />
      <RoomReservationDetailModal
        reservation={selectedReservation}
        roomName={selectedReservationRoomName}
        open={openDetailModal}
        onClose={() => {
          setOpenDetailModal(false);
          setSelectedReservation(null);
          setSelectedReservationRoomName(null);
        }}
        deleteReservation={handleDeleteReservation}
      />
      <RoomsHeader
        onOpenReserve={() => {
          setCreateModalDraft(null);
          setCreateModalDate(date);
          setCreateModalOpen(true);
        }}
      />
      {isMobile && (
        <CompactRoomListCard
          date={date}
          onDateChange={setDate}
          rooms={rooms}
          onClickListItem={handleCreateReservationFromDraft}
          reservationStatusMap={reservationStatusMap}
        />
      )}
      {!isMobile && (
        <OccupancyCard
          date={date}
          onDateChange={setDate}
          loading={loading}
          onClickFreeCell={handleCreateReservationFromDraft}
          setOpenDetailModal={setOpenDetailModal}
          setSelectedReservation={setSelectedReservation}
          setSelectedReservationRoomName={setSelectedReservationRoomName}
          hourlyRows={hourlyOccupancyRows}
          slotMinutes={slotMinutes}
          dailyRows={dailyOccupancyRows}
          weekDays={weekDays}
        />
      )}
    </div>
  );
};

export default RoomsPage;
