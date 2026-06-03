import React from 'react';
import { DatePicker } from 'antd';
import dayjs from 'dayjs';
import type { Dayjs } from 'dayjs';
import { useTranslation } from 'react-i18next';
import styles from '@/features/parking/Parking.module.css';
import type { ParkingReservationDto, ParkingWaitingQueueEntryDto } from '@/features/parking/types';
import { Car } from 'lucide-react';
import LabeledCard from '@/common/components/LabeledCard';
import SmallListItem from '@/common/components/SmallListItem';
import UserDisplay from '@/common/components/UserDisplay';
import { getDatePickerFormat, getDatePickerLocale, toIsoDate } from '@/common/utils/dateUtils';

/**
 * ReservationListForDate
 *
 * Renders a card showing reservations and waiting-list entries for a selected date.
 * Allows changing the date via a date picker in the header.
 */
interface Props {
  selectedDateIso: string;
  onDateChange?: (iso: string) => void;
  reservations: ParkingReservationDto[];
  waiting: ParkingWaitingQueueEntryDto[];
}

const ReservationListForDate: React.FC<Props> = ({
  selectedDateIso,
  onDateChange,
  reservations,
  waiting,
}) => {
  const { t, i18n } = useTranslation();

  // Handle date picker changes
  const handleDateChange = (value: Dayjs | null) => {
    if (!value) return;
    if (onDateChange) onDateChange(toIsoDate(value.toDate()));
  };

  return (
    <LabeledCard
      title={t('parking.todayOverviewTitle')}
      subtitle={t('parking.todayOverviewSubtitle')}
      headerExtra={
        // Date picker for selecting the date
        <div className={styles.datePickerContainer}>
          <DatePicker
            size="middle"
            value={selectedDateIso ? dayjs(selectedDateIso, 'YYYY-MM-DD') : undefined}
            onChange={handleDateChange}
            style={{ width: '100%' }}
            format={getDatePickerFormat(i18n.language)}
            locale={getDatePickerLocale(i18n.language)}
          />
        </div>
      }
    >
      {/* Short info with number of reservations and waiting entries */}
      <div className={styles.reservationNumberLine}>
        <Car size={18} />
        <div style={{ fontWeight: 600 }}>
          {t('parking.reservedLabel', { count: reservations.length })}
        </div>
      </div>

      {/* List of reservations and waiting entries */}
      <div className={styles.cardList}>
        {reservations.map((r) => {
          const uid = r.userId ?? null;
          return (
            <SmallListItem
              key={`res-${r.id}-${uid ?? ''}`}
              icon={<Car />}
              variant="green"
              title={<UserDisplay userId={uid} fallback={t('parking.card.userUnknown')} />}
              subtitle={t('parking.card.spotLabel')}
            />
          );
        })}

        {/* List of waiting entries */}
        {waiting.map((w) => {
          const uid = w.userId ?? null;
          return (
            <SmallListItem
              key={`wait-${uid ?? ''}`}
              icon={<Car />}
              variant="orange"
              title={<UserDisplay userId={uid} fallback={t('parking.card.userUnknown')} />}
              subtitle={t('parking.waitingLabel')}
            />
          );
        })}
      </div>
    </LabeledCard>
  );
};

export default ReservationListForDate;
