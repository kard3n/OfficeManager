import type { RoomReservation, TimeSlot } from '@/features/rooms/types.ts';
import { timeToMinutes } from '@/common/utils/dateUtils.ts';
import dayjs from 'dayjs';

export const TIME_SLOT_LENGTH_MINUTES: number = 30;

/**
 * Returns all time slots that are not applicable for start slots as they are occupied.
 * @param allSlots all slots of the day - whether occupied or not
 * @param reservations all reservations of the day
 */
const getBlockedStartTimes = (allSlots: TimeSlot[], reservations: RoomReservation[]): number[] => {
  const blocked: number[] = [];

  reservations.forEach((reservation) => {
    if (reservation.isWholeDay) {
      blocked.push(...allSlots.map((slot) => slot.key));
    } else {
      const start = timeToMinutes(reservation.startTime!);
      const end = timeToMinutes(reservation.endTime!);

      const startSlot = start - (start % TIME_SLOT_LENGTH_MINUTES);

      for (let t = startSlot; t < end; t += TIME_SLOT_LENGTH_MINUTES) {
        blocked.push(t);
      }
    }
  });
  return blocked;
};

/**
 * Returns all slots that can be selected as start slots in the CreateReservationModal
 * @param reservations all reservations of the day
 */
export const getFreeStartSlots = (reservations: RoomReservation[]): TimeSlot[] => {
  const slots = generateSlots();
  const blocked = getBlockedStartTimes(slots, reservations);
  return slots.filter((slot) => !blocked.includes(slot.key));
};

/**
 * Generates time slots for room reservations
 * @param startHour the first hour for which rooms can be reserved. Default: 8
 * @param endHour the last hour for which rooms can be reserved. Default: 18
 * @param slotMinutes the amount of minutes per slots. Default: `TIME_SLOT_LENGTH_MINUTES`
 */
export const generateSlots = (
  startHour = 8,
  endHour = 18,
  slotMinutes = TIME_SLOT_LENGTH_MINUTES,
): TimeSlot[] => {
  const slots: TimeSlot[] = [];

  let current = dayjs().hour(startHour).minute(0);
  const end = dayjs().hour(endHour).minute(0);

  while (current.isBefore(end)) {
    slots.push({
      key: current.hour() * 60 + current.minute(),
      date: current,
    });
    current = current.add(slotMinutes, 'minute');
  }

  return slots;
};

/**
 * Returns all slots that can be selected as end slots in the CreateReservationModal based on the selected start slot.
 * I.e. all slots from the selected start slot until the next reservation or end of day.
 * @param startSlot the selected start slot
 * @param reservations all reservations of that day
 */
export const getFreeEndSlots = (startSlot: number, reservations: RoomReservation[]): TimeSlot[] => {
  const result: TimeSlot[] = [];

  const slots = generateSlots();

  const candidateSlots = slots.filter((slot) => slot.key > startSlot);

  for (const slot of candidateSlots) {
    const overlaps = reservations.some((reservation) => {
      if (reservation.isWholeDay) return true;

      const reservationStart = timeToMinutes(reservation.startTime!);
      const reservationEnd = timeToMinutes(reservation.endTime!);

      return startSlot < reservationEnd && slot.key > reservationStart;
    });

    if (overlaps) {
      break;
    }

    result.push(slot);
  }
  return result;
};
