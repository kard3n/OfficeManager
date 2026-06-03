import React from 'react';
import {
  type DailyOccupancyRow,
  type OccupancyCell,
  type RoomReservation,
  type RoomReservationDraft,
} from '@/features/rooms/types.ts';
import dayjs from 'dayjs';
import type { ColumnsType, ColumnType } from 'antd/es/table';
import { Table, Typography } from 'antd';
import styles from '@/features/rooms/Rooms.module.css';
import FreeCell from '@/features/rooms/components/FreeCell.tsx';
import OccupiedCell from '@/features/rooms/components/OccupiedCell.tsx';

interface Props {
  rows: DailyOccupancyRow[];
  buildBaseColumns: () => ColumnsType<DailyOccupancyRow>;
  weekDays: dayjs.Dayjs[];
  onClickFreeCell: (draft: RoomReservationDraft) => void;
  setOpenDetailModal: (open: boolean) => void;
  setSelectedReservation: (selectedReservation: RoomReservation) => void;
  setSelectedReservationRoomName: (roomName: string) => void;
  loading: boolean;
}

/**
 * DailyOccupancyTable
 *
 * Table used to display entire day room occupancies for the whole week.
 *
 * Props:
 * - `date`: the currently selected date
 * - `rows`: the data for the table
 * - `buildBaseColumns`: called to create base columns (room, type, capacity)
 * - `weekDays`: list of all dates for the week of the selected date to create other columns
 * - `onClickFreeCell`: called when clicked on a cell with no reservation
 * - `setOpenDetailModal`: opens the detail modal to delete reservations
 * - `setSelectedReservation`: sets the reservation to be displayed in the detail modal
 * - `setSelectedReservationRoomName`: sets the room name for the detail modal
 * - `loading`: loading state
 */
const DailyOccupancyTable: React.FC<Props> = ({
  rows,
  buildBaseColumns,
  weekDays,
  onClickFreeCell,
  setOpenDetailModal,
  setSelectedReservation,
  setSelectedReservationRoomName,
  loading,
}) => {
  const { Text } = Typography;

  const columns: ColumnsType<DailyOccupancyRow> = [
    ...buildBaseColumns(),
    ...weekDays.map((day): ColumnType<DailyOccupancyRow> => {
      const dateKey = day.format('YYYY-MM-DD');
      return {
        title: (
          <div style={{ textWrap: 'nowrap' }}>
            <Text strong>{day.format('dd') + ', '}</Text>
            <Text type={'secondary'}>{day.format('DD.MM')}</Text>
          </div>
        ),
        dataIndex: ['cells', dateKey],
        align: 'center',
        onCell: (record: DailyOccupancyRow) => {
          const reservation = record.cells[day.format('YYYY-MM-DD')];

          if (!reservation) return {};

          return {
            className: styles.occupiedCell,
          };
        },
        render: (cell: OccupancyCell, row: DailyOccupancyRow) =>
          cell.type === 'free' ? (
            <FreeCell
              onClick={() => {
                onClickFreeCell({
                  roomId: row.room.id,
                  date: day,
                  isWholeDay: true,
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
      };
    }),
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

export default DailyOccupancyTable;
