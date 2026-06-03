import React from 'react';
import {
  type RoomReservationStatus,
  type Room,
  ROOM_TYPE_I18N_KEYS,
  type RoomReservationDraft,
} from '@/features/rooms/types.ts';
import LabeledCard from '@/common/components/LabeledCard.tsx';
import SmallListItem from '@/common/components/SmallListItem.tsx';
import { useTranslation } from 'react-i18next';
import styles from '@/features/rooms/Rooms.module.css';
import { Building2, ChevronLeft, ChevronRight } from 'lucide-react';
import dayjs from 'dayjs';
import { Button, DatePicker } from 'antd';
import { getDatePickerFormat, getDatePickerLocale } from '@/common/utils/dateUtils.ts';

interface Props {
  date: dayjs.Dayjs;
  onDateChange: (date: dayjs.Dayjs) => void;
  rooms: Room[];
  onClickListItem: (draft: RoomReservationDraft) => void;
  reservationStatusMap: Map<number, RoomReservationStatus>;
}

/**
 * CompactRoomListCard
 *
 * A compact view of room reservations for mobile devices
 *
 * - `date`: the currently selected date
 * - `rooms`: list of all rooms that can be reserved
 * - `onClickListItem`: action handler for the SmallListItem action
 * - `reservationStatusMap`: A map that contains a status message (e.g. 'free until 12:00 am') for each room id
 */
const CompactRoomListCard: React.FC<Props> = ({
  date,
  onDateChange,
  rooms,
  onClickListItem,
  reservationStatusMap,
}) => {
  const { t, i18n } = useTranslation();

  // build the displayed status text based on the RoomReservationStatus of the reservationStatusMap
  const statusText = (roomId: number) => {
    const reservationStatus = reservationStatusMap.get(roomId);

    if (!reservationStatus) {
      return '';
    }

    if (reservationStatus.status === 'wholeDayFree') {
      return t('rooms.reservationStatus.wholeDayFree');
    }

    if (reservationStatus.status === 'wholeDayOccupied') {
      return t('rooms.reservationStatus.wholeDayOccupied');
    }

    const time = reservationStatus.time;

    if (!time) {
      return '';
    }

    if (reservationStatus.status === 'freeUntil') {
      return t('rooms.reservationStatus.freeUntil', { time: dayjs(time, 'HH:mm').format('LT') });
    }

    if (reservationStatus.status === 'occupiedUntil') {
      return t('rooms.reservationStatus.occupiedUntil', {
        time: dayjs(time, 'HH:mm').format('LT'),
      });
    }

    return '';
  };

  return (
    <LabeledCard
      title={t('rooms.allRooms')}
      headerExtra={
        <div className={styles.datePicker}>
          <Button
            type="text"
            icon={<ChevronLeft size={16} />}
            onClick={() => onDateChange(date.subtract(1, 'day'))}
          />
          <DatePicker
            value={date}
            onChange={onDateChange}
            locale={getDatePickerLocale(i18n.language)}
            format={getDatePickerFormat(i18n.language)}
          />
          <Button
            type="text"
            icon={<ChevronRight size={16} />}
            onClick={() => onDateChange(date.add(1, 'day'))}
          />
        </div>
      }
    >
      <div className={styles.compactListContainer}>
        {rooms.map((room) => {
          return (
            <SmallListItem
              key={room.id}
              title={room.name}
              subtitle={t(ROOM_TYPE_I18N_KEYS[room.type]) + ' (' + room.capacity + ')'}
              icon={<Building2 />}
              actionButtonOnClick={() =>
                onClickListItem({
                  roomId: room.id,
                  date: date,
                })
              }
              actionButtonText={t('rooms.reserve')}
              actionButtonVariant="blue"
              actionSubText={statusText(room.id)}
            />
          );
        })}
      </div>
    </LabeledCard>
  );
};

export default CompactRoomListCard;
