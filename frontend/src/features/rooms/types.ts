import type { DateFromBackend } from '@/common/types/types.ts';
import dayjs from 'dayjs';

export type Room = {
  id: number;
  name: string;
  location: string;
  capacity: number;
  type: RoomType;
};

export type RoomType = 'OFFICE' | 'CONFERENCE' | 'SINGLE_OFFICE' | 'OTHER';

export const ROOM_TYPE_I18N_KEYS: Record<RoomType, string> = {
  OFFICE: 'rooms.roomType.office',
  CONFERENCE: 'rooms.roomType.conference',
  SINGLE_OFFICE: 'rooms.roomType.singleOffice',
  OTHER: 'rooms.roomType.other',
};

export type RoomReservation = {
  id: number;
  userId: number;
  roomId: number;
  date: DateFromBackend;
  isWholeDay: boolean;
  startTime?: string;
  endTime?: string;
  bookingReason?: string;
};

export type RoomReservationCreateDto = {
  roomId: number;
  date: string;
  isWholeDay: boolean;
  startTime?: string;
  endTime?: string;
  bookingReason?: string;
};

export type TimeSlot = {
  key: number;
  date: dayjs.Dayjs;
};

export type RoomCreateDto = {
  name: string;
  location: string;
  capacity: number;
  type: RoomType;
};

export type OccupancyCell =
  | { type: 'free' }
  | {
      type: 'occupied';
      reservation: RoomReservation;
      roomName: string;
      isStart: boolean;
      isEnd: boolean;
    };

export type OccupancyRow = {
  key: number;
  room: Room;
};

export type HourlyOccupancyRow = {
  key: number;
  room: Room;
  [slotMinutes: number]: OccupancyCell;
};

export type DailyOccupancyRow = {
  key: number;
  room: Room;
  cells: Record<string, OccupancyCell>;
};

export type RoomReservationDraft = {
  roomId: number;
  date: dayjs.Dayjs;
  startTime?: number;
  isWholeDay?: boolean;
};

export type RoomReservationStatus = {
  status: 'freeUntil' | 'occupiedUntil' | 'wholeDayFree' | 'wholeDayOccupied';
  time?: string;
};
