import type {
  DailyOccupancyRow,
  HourlyOccupancyRow,
  RoomReservationStatus,
  Room,
  RoomReservation,
  RoomType,
  TimeSlot,
} from '@/features/rooms/types.ts';
import { timeToMinutes } from '@/common/utils/dateUtils.ts';
import { TIME_SLOT_LENGTH_MINUTES } from '@/features/rooms/util/timeSlots.ts';
import dayjs from 'dayjs';

/**
 * Maps room reservations to HourlyOccupancyRows, the data that is displayed in the HourlyOccupancyTable.
 * @param rooms all rooms
 * @param reservations all reservations of that day
 * @param slotMinutes all possible time slots
 * @param roomTypes list of RoomTypes that allow hourly reservations
 */
export const mapReservationsToHourlyOccupancy = (
  rooms: Room[],
  reservations: RoomReservation[],
  slotMinutes: TimeSlot[],
  roomTypes: RoomType[],
): HourlyOccupancyRow[] => {
  return rooms
    .filter((room) => roomTypes.includes(room.type))
    .map((room) => {
      const row: HourlyOccupancyRow = {
        key: room.id,
        room: room,
      };

      const slotMap: Record<number, RoomReservation | null> = {};

      slotMinutes.forEach((slot) => {
        slotMap[slot.key] = null;
      });

      const roomReservations = reservations.filter(
        (roomReservation) => roomReservation.roomId === room.id,
      );

      for (const reservation of roomReservations) {
        if (reservation.isWholeDay) {
          slotMinutes.forEach((slot) => {
            slotMap[slot.key] = reservation;
          });
          continue;
        }

        const startTime = timeToMinutes(reservation.startTime!);
        const endTime = timeToMinutes(reservation.endTime!);

        slotMinutes.forEach((slot) => {
          if (slot.key + TIME_SLOT_LENGTH_MINUTES > startTime && slot.key < endTime) {
            slotMap[slot.key] = reservation;
          }
        });
      }

      slotMinutes.forEach((slot, index) => {
        const current = slotMap[slot.key];

        if (!current) {
          row[slot.key] = { type: 'free' };
          return;
        }

        const prevSlot = slotMinutes[index - 1];
        const nextSlot = slotMinutes[index + 1];

        const prev = prevSlot ? slotMap[prevSlot.key] : null;
        const next = nextSlot ? slotMap[nextSlot.key] : null;

        row[slot.key] = {
          type: 'occupied',
          reservation: current,
          roomName: room.name,
          isStart: !prev || prev.id !== current.id,
          isEnd: !next || next.id !== current.id,
        };
      });

      return row;
    });
};

/**
 * Maps room reservations to DailyOccupancyRow, the data that is displayed in the DailyOccupancyTable.
 * @param rooms all rooms
 * @param reservations all reservations of the week
 * @param weekDays list of all dates of the selected week
 * @param roomTypes list of RoomTypes that allow whole day reservations
 */
export const mapReservationsToDailyOccupancy = (
  rooms: Room[],
  reservations: RoomReservation[],
  weekDays: dayjs.Dayjs[],
  roomTypes: RoomType[],
): DailyOccupancyRow[] => {
  return rooms
    .filter((room) => roomTypes.includes(room.type))
    .map((room) => {
      const row: DailyOccupancyRow = {
        key: room.id,
        room: room,
        cells: {},
      };

      const dateMap: Record<string, RoomReservation[]> = {};

      weekDays.forEach((date) => {
        dateMap[date.format('YYYY-MM-DD')] = [];
      });

      reservations
        .filter((roomReservation) => roomReservation.roomId === room.id)
        .forEach((reservation) => {
          weekDays
            .filter((date) => date.format('YYYY-MM-DD') === reservation.date)
            .forEach((date) => {
              dateMap[date.format('YYYY-MM-DD')].push(reservation);
            });
        });

      weekDays.forEach((date) => {
        const currentReservations = dateMap[date.format('YYYY-MM-DD')];

        if (currentReservations.some((reservation) => reservation.isWholeDay)) {
          row.cells[date.format('YYYY-MM-DD')] = {
            type: 'occupied',
            reservation: currentReservations.find((reservation) => reservation.isWholeDay)!,
            roomName: room.name,
            isStart: true,
            isEnd: true,
          };
        } else if (currentReservations.length === 0) {
          row.cells[date.format('YYYY-MM-DD')] = { type: 'free' };
        } else {
          row.cells[date.format('YYYY-MM-DD')] = {
            type: 'occupied',
            reservation: currentReservations[0],
            roomName: room.name,
            isStart: true,
            isEnd: true,
          };
        }
      });
      return row;
    });
};

/**
 * Returns the status map for the mobile list view.
 * It maps the room id to the reservation status, that indicates the period of time until a room is free or occupied again.
 * @param rooms list of all rooms
 * @param reservations all reservations of the date
 * @param currentTime the current system date and time if the selected date is today. Otherwise, start of day is expected.
 */
export const getReservationStatusMap = (
  rooms: Room[],
  reservations: RoomReservation[],
  currentTime: dayjs.Dayjs,
): Map<number, RoomReservationStatus> => {
  const reservationStatusMap: Map<number, RoomReservationStatus> = new Map();

  rooms.forEach((room) => {
    const reservationsForRoom = reservations.filter(
      (reservation) => reservation.roomId === room.id,
    );

    if (reservationsForRoom.length === 0) {
      reservationStatusMap.set(room.id, { status: 'wholeDayFree' });
    } else if (reservationsForRoom.some((reservation) => reservation.isWholeDay)) {
      reservationStatusMap.set(room.id, { status: 'wholeDayOccupied' });
    } else {
      const upcomingReservations = reservationsForRoom.filter(
        (reservation) =>
          !dayjs(`${reservation.date} ${reservation.endTime}`, 'YYYY-MM-DD HH:mm').isBefore(
            currentTime,
          ),
      );

      if (upcomingReservations.length === 0) {
        reservationStatusMap.set(room.id, { status: 'wholeDayFree' });
      } else {
        const nextReservation = upcomingReservations.reduce((min, current) =>
          current.startTime! < min.startTime! ? current : min,
        );
        if (
          dayjs(
            `${nextReservation.date} ${nextReservation.startTime}`,
            'YYYY-MM-DD HH:mm',
          ).isBefore(currentTime)
        ) {
          reservationStatusMap.set(room.id, {
            status: 'occupiedUntil',
            time: nextReservation.endTime,
          });
        } else {
          reservationStatusMap.set(room.id, {
            status: 'freeUntil',
            time: nextReservation.startTime,
          });
        }
      }
    }
  });

  return reservationStatusMap;
};
