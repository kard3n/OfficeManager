import { useTranslation } from 'react-i18next';
import React, { useEffect, useState } from 'react';
import InfoTile from '@/common/components/InfoTile';
import TilesGrid from '@/common/components/InfoTilesGrid';
import { Building2, Car, Coffee } from 'lucide-react';
import { getSpaces, getReservationCountInRange } from '@/features/parking/api';
import { getCoffeeTasksInRange } from '@/features/coffee/api';
import { fetchRooms, fetchRoomReservations } from '@/features/rooms/api';
import { toIsoDate } from '@/common/utils/dateUtils';
import { useUserDisplayName } from '@/common/utils/userUtils';
import type { CoffeeTaskDto } from '@/features/coffee/types';
import logger from '@/common/logger';

// Dashboard info tiles
interface TilesProps {
  currentUserId?: number;
}

const DashboardTiles: React.FC<TilesProps> = ({ currentUserId }) => {
  const { t } = useTranslation();

  const [totalSpaces, setTotalSpaces] = useState<number | null>(null);
  const [occupiedToday, setOccupiedToday] = useState<number | null>(null);
  const [coffeeTodayId, setCoffeeTodayId] = useState<number | null>(null);
  const [totalRooms, setTotalRooms] = useState<number | null>(null);
  const [freeRoomsToday, setFreeRoomsToday] = useState<number | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const today = toIsoDate(new Date());

        // total number of parking spaces
        const total = await getSpaces();
        setTotalSpaces(total);

        // parking reservation count for today
        if (total != null) {
          const counts = await getReservationCountInRange(today, today);
          const occ = counts ? (counts[today] ?? 0) : 0;
          setOccupiedToday(occ);
        }

        // coffee task for today
        const tasks = await getCoffeeTasksInRange(today, today);
        if (tasks && tasks.length > 0) {
          const userId = (tasks[0] as CoffeeTaskDto).userId ?? null;
          if (userId != null) {
            setCoffeeTodayId(userId);
          }
        }

        // rooms: total and free right now
        const rooms = await fetchRooms();
        setTotalRooms(rooms.length);
        const reservations = await fetchRoomReservations(today, today);

        const now = new Date();
        const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

        const activeReservations = reservations.filter((r) => {
          if (r.isWholeDay) return true;
          if (r.startTime && r.endTime) {
            return currentTime >= r.startTime && currentTime < r.endTime;
          }
          return false;
        });

        const occupiedRoomIds = new Set(activeReservations.map((r) => r.roomId));
        setFreeRoomsToday(rooms.length - occupiedRoomIds.size);
      } catch (error) {
        logger.error('DashboardTiles: Error loading data', error);
      }
    };

    load();
  }, [currentUserId]);

  const available =
    typeof totalSpaces === 'number' && typeof occupiedToday === 'number'
      ? Math.max(0, totalSpaces - occupiedToday)
      : null;

  return (
    <TilesGrid columns={3}>
      {/* Number of rooms currently free */}
      <InfoTile
        topText={t('dashboard.roomsTodayTitle')}
        mainText={
          freeRoomsToday != null && totalRooms != null ? `${freeRoomsToday}/${totalRooms}` : '-'
        }
        subText={t('dashboard.roomsTodaySubtitle')}
        icon={<Building2 />}
      />

      {/* Number of free parking spots */}
      <InfoTile
        topText={t('dashboard.spotsFreeTitle')}
        mainText={available != null ? `${available}/${totalSpaces}` : '-'}
        subText={t('dashboard.spotsFreeSubtitle')}
        icon={<Car />}
      />

      {/* Person responsible for cleaning the coffee machine today */}
      <InfoTile
        topText={t('dashboard.coffeeTaskTodayTitle')}
        mainText={useUserDisplayName(coffeeTodayId, t('coffee.tiles.noOne'))}
        subText={
          coffeeTodayId === currentUserId
            ? t('coffee.tiles.todayYou')
            : t('coffee.tiles.todaySomeone')
        }
        icon={<Coffee />}
        variant={coffeeTodayId === currentUserId ? 'green' : 'default'}
      />
    </TilesGrid>
  );
};

export default DashboardTiles;
