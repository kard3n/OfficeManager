import React from 'react';
import type { RoomReservation } from '@/features/rooms/types.ts';
import styles from '@/features/rooms/Rooms.module.css';
import { useAuth } from '@/auth/useAuth.tsx';

interface Props {
  reservation: RoomReservation;
  roomName: string;
  isStart: boolean;
  isEnd: boolean;
  setOpenDetailModal: (open: boolean) => void;
  setSelectedReservation: (selectedReservation: RoomReservation) => void;
  setSelectedReservationRoomName: (roomName: string) => void;
}

/**
 * OccupiedCell
 *
 * A cell of an OccupancyTable that indicates there is a reservation for the corresponding slot.
 * It can be starting and ending at the same time, indicating that the reservation only covers one single cell.
 *
 * Props:
 * - `reservation`: the reservation that belongs to the cell
 * - `roomName`: the name of the room of the reservation
 * - `ìsStart`: flag that indicates that this cell is the starting cell of a reservation (used for styling)
 * - `ìsEnd`: flag that indicates that this cell is the ending cell of a reservation (used for styling)
 * - `setOpenDetailModal`: opens the detail modal to delete reservations
 * - `setSelectedReservation`: sets the reservation to be displayed in the detail modal
 * - `setSelectedReservationRoomName`: sets the room name for the detail modal
 */
const OccupiedCell: React.FC<Props> = ({
  reservation,
  roomName,
  isStart,
  isEnd,
  setOpenDetailModal,
  setSelectedReservation,
  setSelectedReservationRoomName,
}) => {
  const { user } = useAuth();

  return (
    <>
      <div
        className={`${styles.occupiedCellContent} ${isStart && isEnd ? styles.singleCell : `${isStart ? styles.startCell : ''} ${isEnd ? styles.endCell : ''}`} ${user?.id === reservation.userId ? styles.ownReservation : styles.otherReservation}`}
        onClick={() => {
          setSelectedReservation(reservation);
          setSelectedReservationRoomName(roomName);
          setOpenDetailModal(true);
        }}
      />
    </>
  );
};

export default OccupiedCell;
