import React from 'react';
import dayjs from 'dayjs';
import {
  type DailyOccupancyRow,
  type HourlyOccupancyRow,
  type OccupancyRow,
  ROOM_TYPE_I18N_KEYS,
  type RoomReservation,
  type RoomReservationDraft,
  type TimeSlot,
} from '@/features/rooms/types.ts';
import LabeledCard from '@/common/components/LabeledCard.tsx';
import styles from '@/features/rooms/Rooms.module.css';
import { Button, DatePicker, Typography } from 'antd';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { getDatePickerFormat, getDatePickerLocale } from '@/common/utils/dateUtils.ts';
import { useTranslation } from 'react-i18next';
import HourlyOccupancyTable from '@/features/rooms/components/HourlyOccupancyTable.tsx';
import DailyOccupancyTable from '@/features/rooms/components/DailyOccupancyTable.tsx';
import type { ColumnsType } from 'antd/es/table';

interface Props {
  date: dayjs.Dayjs;
  onDateChange: (date: dayjs.Dayjs) => void;
  loading: boolean;
  onClickFreeCell: (draft: RoomReservationDraft) => void;
  setOpenDetailModal: (open: boolean) => void;
  setSelectedReservation: (selectedReservation: RoomReservation) => void;
  setSelectedReservationRoomName: (roomName: string) => void;
  hourlyRows: HourlyOccupancyRow[];
  slotMinutes: TimeSlot[];
  dailyRows: DailyOccupancyRow[];
  weekDays: dayjs.Dayjs[];
}

/**
 * OccupancyCard
 *
 * Displays an option to change the date and tables for room occupancies of rooms that can be reserved hourly and daily.
 *
 * Props:
 * - `date`: the currently selected date
 * - `onDateChange`: called when the selected date is changed
 * - `loading`: loading status
 * - `onClickFreeCell`: called when clicked on a cell with no reservation. It should trigger the create-modal.
 * - `setOpenDetailModal`: opens the detail modal to delete reservations
 * - `setSelectedReservation`: sets the reservation to be displayed in the detail modal
 * - `setSelectedReservationRoomName`: sets the room name for the detail modal
 * - `hourlyRows`: data for the HourlyOccupancyTable component
 * - `slotMinutes`: slots for the HourlyOccupancyTable components
 * - `dailyRows`: data for the DailyOccupancyTable component
 * - `weekDays`: slots for the DailyOccupancyTable component
 */
const OccupancyCard: React.FC<Props> = ({
  date,
  onDateChange,
  loading,
  onClickFreeCell,
  setOpenDetailModal,
  setSelectedReservation,
  setSelectedReservationRoomName,
  hourlyRows,
  slotMinutes,
  dailyRows,
  weekDays,
}) => {
  const { t, i18n } = useTranslation();
  const { Text, Title } = Typography;

  // common columns that are used in both tables
  const buildBaseColumns = <T extends OccupancyRow>(): ColumnsType<T> => [
    {
      title: t('rooms.occupancyCard.room'),
      fixed: 'left',
      render: (record: OccupancyRow) => <div className={styles.roomCell}>{record.room.name}</div>,
      width: 120,
    },
    {
      title: t('rooms.occupancyCard.type'),
      render: (row: OccupancyRow) => (
        <div style={{ width: '100px' }}>{t(ROOM_TYPE_I18N_KEYS[row.room.type])}</div>
      ),
      fixed: 'left',
      width: 120,
    },
    {
      title: t('rooms.occupancyCard.capacity'),
      dataIndex: ['room', 'capacity'],
      fixed: 'left',
      width: 90,
    },
  ];

  return (
    <LabeledCard
      title={t('rooms.occupancyCard.title')}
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
      <div className={styles.occupancyCardContainer}>
        <div className={styles.occupancyTableTitle}>
          <Title level={4} style={{ margin: 0 }}>
            {t('rooms.occupancyCard.hourlyReservable')}
          </Title>
          <Text type="secondary">{t('rooms.occupancyCard.hourlyRoomTypes')}</Text>
        </div>
        <HourlyOccupancyTable
          rows={hourlyRows}
          buildBaseColumns={buildBaseColumns}
          slotMinutes={slotMinutes}
          loading={loading}
          date={date}
          onClickFreeCell={onClickFreeCell}
          setOpenDetailModal={setOpenDetailModal}
          setSelectedReservation={setSelectedReservation}
          setSelectedReservationRoomName={setSelectedReservationRoomName}
        />
        <div className={styles.occupancyTableTitle}>
          <Title level={4} style={{ marginTop: 25, marginBottom: 0 }}>
            {t('rooms.occupancyCard.dailyReservable')}
          </Title>
          <Text type="secondary">{t('rooms.occupancyCard.dailyRoomTypes')}</Text>
        </div>

        <DailyOccupancyTable
          rows={dailyRows}
          buildBaseColumns={buildBaseColumns}
          loading={loading}
          onClickFreeCell={onClickFreeCell}
          setOpenDetailModal={setOpenDetailModal}
          setSelectedReservation={setSelectedReservation}
          setSelectedReservationRoomName={setSelectedReservationRoomName}
          weekDays={weekDays}
        />

        <div className={styles.occupancyLegend}>
          <div className={styles.legendItem}>
            <span className={`${styles.dot} ${styles.dotGreen}`} />{' '}
            {t('rooms.occupancyCard.legend.reservedByYou')}
          </div>
          <div className={styles.legendItem}>
            <span className={`${styles.dot} ${styles.dotRed}`} />{' '}
            {t('rooms.occupancyCard.legend.reservedByOthers')}
          </div>
        </div>
      </div>
    </LabeledCard>
  );
};

export default OccupancyCard;
