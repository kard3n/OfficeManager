import React from 'react';
import { Table } from 'antd';
import {
  type OccupancyCell,
  type HourlyOccupancyRow,
  type RoomReservationDraft,
  type TimeSlot,
  type RoomReservation,
} from '@/features/rooms/types.ts';
import type { ColumnsType, ColumnType } from 'antd/es/table';
import OccupiedCell from '@/features/rooms/components/OccupiedCell.tsx';
import styles from '@/features/rooms/Rooms.module.css';
import dayjs from 'dayjs';
import FreeCell from '@/features/rooms/components/FreeCell.tsx';

interface Props {
  date: dayjs.Dayjs;
  rows: HourlyOccupancyRow[];
  buildBaseColumns: () => ColumnsType<HourlyOccupancyRow>;
  slotMinutes: TimeSlot[];
  onClickFreeCell: (draft: RoomReservationDraft) => void;
  setOpenDetailModal: (open: boolean) => void;
  setSelectedReservation: (selectedReservation: RoomReservation) => void;
  setSelectedReservationRoomName: (roomName: string) => void;
  loading: boolean;
}

/**
 * HourlyOccupancyTable
 *
 * Table used to display room occupancies for a single day.
 *
 * Props:
 * - `date`: the currently selected date
 * - `rows`: the data for the table
 * - `buildBaseColumns`: called to create base columns (room, type, capacity)
 * - `slotMinutes`: list of TimeSlots to create other columns
 * - `onClickFreeCell`: called when clicked on a cell with no reservation
 * - `setOpenDetailModal`: opens the detail modal to delete reservations
 * - `setSelectedReservation`: sets the reservation to be displayed in the detail modal
 * - `setSelectedReservationRoomName`: sets the room name for the detail modal
 * - `loading`: loading state
 */
const HourlyOccupancyTable: React.FC<Props> = ({
  date,
  rows,
  buildBaseColumns,
  slotMinutes,
  onClickFreeCell,
  setOpenDetailModal,
  setSelectedReservation,
  setSelectedReservationRoomName,
  loading,
}) => {
  const columns: ColumnsType<HourlyOccupancyRow> = [
    ...buildBaseColumns(),
    ...slotMinutes.map(
      (slot): ColumnType<HourlyOccupancyRow> => ({
        title: slot.date.format('LT'),
        dataIndex: slot.key,
        align: 'center',
        onCell: (record: HourlyOccupancyRow) => {
          const reservation = record[slot.key];

          if (!reservation) return {};

          return {
            className: styles.occupiedCell,
          };
        },
        render: (cell: OccupancyCell, row: HourlyOccupancyRow) =>
          cell.type === 'free' ? (
            <FreeCell
              onClick={() => {
                onClickFreeCell({
                  roomId: row.room.id,
                  date: date,
                  startTime: slot.key,
                });
              }}
            />
          ) : (
            <OccupiedCell
              reservation={cell.reservation}
              roomName={cell.roomName}
              isStart={cell.isStart}
              isEnd={cell.isEnd}
              setOpenDetailModal={setOpenDetailModal}
              setSelectedReservation={setSelectedReservation}
              setSelectedReservationRoomName={setSelectedReservationRoomName}
            />
          ),
      }),
    ),
  ];

  return (
    <Table
      className={styles.occupancyTable}
      dataSource={rows}
      columns={columns}
      scroll={{ x: true }}
      loading={loading}
      pagination={false}
    />
  );
};

export default HourlyOccupancyTable;
