import { useTranslation } from 'react-i18next';
import { useEffect, useState } from 'react';
import styles from '@/features/parking/Parking.module.css';
import { Building2, Car } from 'lucide-react';
import LabeledCard from '@/common/components/LabeledCard';
import SmallListItem from '@/common/components/SmallListItem';
import { getActivePersonalReservations } from '@/features/parking/api';
import { fetchRooms, fetchUserRoomReservationsInRange } from '@/features/rooms/api';
import { toIsoDate, formatDate, formatTimeNoSeconds } from '@/common/utils/dateUtils';
import dayjs from 'dayjs';
import logger from '@/common/logger';
import type { ReservationItem } from './types';

/**
 * NextReservations
 *
 * Renders a card showing the users next room and parking space reservations.
 */

const NextReservations = () => {
  const { t, i18n } = useTranslation();

  const [reservations, setReservations] = useState<ReservationItem[]>([]);

  useEffect(() => {
    let mounted = true;

    (async () => {
      try {
        const today = new Date();
        const start = toIsoDate(today);
        const endDate = new Date(today);
        endDate.setDate(endDate.getDate() + 7);
        const end = toIsoDate(endDate);

        const active = await getActivePersonalReservations();
        if (!mounted) return;

        const res = active?.reservations ?? [];
        const waiting = active?.waitingQueue ?? [];

        // map reservations and waiting entries into unified items
        const items: Array<ReservationItem> = [];

        res.forEach((r) => {
          const dateObj = dayjs(r.date);
          const diffDays = dateObj.startOf('day').diff(dayjs().startOf('day'), 'day');
          const isDue = diffDays <= 0;
          items.push({
            id: `park-res-${r.id}`,
            date: r.date,
            type: 'parking',
            variant: 'green',
            title: t('dashboard.nextReservationsParkingTitle'),
            subtitle: t('dashboard.nextReservationsParkingSubtitle'),
            icon: <Car />,
            actionButtonText: isDue
              ? t('common.today')
              : t('plants.inDays', { count: Math.abs(diffDays) }),
            actionSubText: formatDate(r.date, i18n.language, {
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            }),
          });
        });

        waiting.forEach((w) => {
          const dateObj = dayjs(w.date);
          const diffDays = dateObj.startOf('day').diff(dayjs().startOf('day'), 'day');
          const isDue = diffDays <= 0;
          items.push({
            id: `park-wait-${w.id ?? w.userId}`,
            date: w.date,
            type: 'parking-wait',
            variant: 'orange',
            title: t('dashboard.nextReservationsParkingTitle'),
            subtitle: t('dashboard.nextReservationsParkingWaitingSubtitle'),
            icon: <Car />,
            actionButtonText: isDue
              ? t('common.today')
              : t('plants.inDays', { count: Math.abs(diffDays) }),
            actionSubText: formatDate(w.date, i18n.language, {
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            }),
          });
        });

        // Fetch room reservations for current user in range and add to items
        try {
          const [rooms, roomReservations] = await Promise.all([
            fetchRooms(),
            fetchUserRoomReservationsInRange(start, end),
          ]);
          if (!mounted) return;

          const roomNameById = new Map(rooms.map((room) => [room.id, room.name]));

          roomReservations.forEach((r) => {
            const dateObj = dayjs(r.date);
            const diffDays = dateObj.startOf('day').diff(dayjs().startOf('day'), 'day');
            const isDue = diffDays <= 0;
            const startTime = formatTimeNoSeconds(r.startTime);
            const endTime = formatTimeNoSeconds(r.endTime);
            const roomName = roomNameById.get(r.roomId) ?? `Room ${r.roomId}`;
            const timePart = r.isWholeDay
              ? formatDate(r.date, i18n.language, {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })
              : `${formatDate(r.date, i18n.language, { day: 'numeric', month: 'long', year: 'numeric' })} • ${startTime}${startTime && endTime ? ' - ' : ''}${endTime}`;
            items.push({
              id: `room-${r.id}`,
              date: String(r.date),
              type: 'room',
              variant: 'default',
              title: r.bookingReason ?? roomName,
              subtitle: roomName,
              icon: <Building2 />,
              actionButtonText: isDue
                ? t('common.today')
                : t('plants.inDays', { count: Math.abs(diffDays) }),
              actionSubText: timePart,
            });
          });
        } catch (e) {
          logger.error('NextReservations: Error fetching room reservations', e);
        }

        items.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
        setReservations(items);
      } catch (e) {
        logger.error('NextReservations: Error loading reservations', e);
      }
    })();

    return () => {
      mounted = false;
    };
  }, [t, i18n.language]);

  return (
    <LabeledCard
      title={t('dashboard.nextReservationsTitle')}
      subtitle={t('dashboard.nextReservationsSubtitle')}
    >
      {/* List of room and parking reservations */}
      <div className={styles.cardList}>
        {reservations.map((r) => {
          // Highlight current items
          const isPastOrToday = toIsoDate(new Date(r.date)) <= toIsoDate(new Date());

          return (
            <SmallListItem
              key={r.id}
              icon={r.icon}
              variant={r.variant ?? 'default'}
              isHighlighted={isPastOrToday}
              title={r.title}
              subtitle={r.subtitle}
              actionButtonText={r.actionButtonText}
              actionSubText={r.actionSubText}
            />
          );
        })}
      </div>
    </LabeledCard>
  );
};

export default NextReservations;
