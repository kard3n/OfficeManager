import logger from '@/common/logger.ts';
import { config } from '@/config.ts';
import type {
  RoomCreateDto,
  Room,
  RoomType,
  RoomReservation,
  RoomReservationCreateDto,
} from '@/features/rooms/types.ts';

const BASE = config.backendUrl;

async function safeFetch(url: string, opts?: RequestInit): Promise<unknown> {
  const res = await fetch(url, { credentials: 'include', ...(opts || {}) });
  if (!res.ok) {
    const txt = await res.text().catch(() => '');
    logger.warn('rooms api non-ok', url, res.status, txt);
    throw new Error(`HTTP ${res.status}`);
  }
  return await res.json();
}

export async function fetchRooms(): Promise<Room[]> {
  const url = `${BASE}/rooms/all`;
  const json = await safeFetch(url);

  if (!Array.isArray(json)) {
    return [];
  }

  return json.map(mapRoom);
}

function mapRoom(raw: Record<string, unknown>): Room {
  return {
    id: Number(raw['id']),
    name: String(raw['name'] ?? ''),
    location: String(raw['location'] ?? ''),
    capacity: Number(raw['capacity'] ?? 0),
    type: mapRoomType(raw['type']),
  };
}

function mapRoomType(value: unknown): RoomType {
  if (
    value === 'OFFICE' ||
    value === 'CONFERENCE' ||
    value === 'SINGLE_OFFICE' ||
    value === 'OTHER'
  ) {
    return value;
  }

  return 'OTHER';
}

export async function createRoom(dto: RoomCreateDto): Promise<Room> {
  const url = `${BASE}/rooms/create`;
  const json = await safeFetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(dto),
  });
  return mapRoom(json as Record<string, unknown>);
}

export async function updateRoom(id: number, dto: RoomCreateDto): Promise<Room> {
  const url = `${BASE}/rooms/update/${id}`;
  const json = await safeFetch(url, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(dto),
  });
  return mapRoom(json as Record<string, unknown>);
}

export async function deleteRoom(id: number): Promise<void> {
  const url = `${BASE}/rooms/delete/${id}`;
  await safeFetch(url, { method: 'DELETE' });
}

export async function fetchRoomReservations(
  startDate: string,
  endDate: string,
): Promise<RoomReservation[]> {
  const url = `${BASE}/rooms/reservation/range?startDate=${encodeURIComponent(startDate)}&endDate=${encodeURIComponent(endDate)}`;
  const json = await safeFetch(url);

  if (!Array.isArray(json)) {
    return [];
  }

  return json.map(mapRoomReservation);
}

export async function fetchUserRoomReservationsInRange(
  startDate: string,
  endDate: string,
): Promise<RoomReservation[]> {
  const url = `${BASE}/rooms/reservation/user/range?startDate=${encodeURIComponent(startDate)}&endDate=${encodeURIComponent(endDate)}`;
  try {
    const json = await safeFetch(url);
    if (!Array.isArray(json)) {
      return [];
    }
    return json.map(mapRoomReservation);
  } catch {
    return [];
  }
}

function mapRoomReservation(raw: Record<string, unknown>): RoomReservation {
  return {
    id: Number(raw['id']),
    userId: Number(raw['userId']),
    roomId: Number(raw['roomId']),
    date: String(raw['date']),
    isWholeDay: Boolean(raw['isWholeDay']),
    startTime: typeof raw['startTime'] === 'string' ? raw['startTime'] : undefined,
    endTime: typeof raw['endTime'] === 'string' ? raw['endTime'] : undefined,
    bookingReason: typeof raw['bookingReason'] === 'string' ? raw['bookingReason'] : undefined,
  };
}

export async function createRoomReservation(
  dto: RoomReservationCreateDto,
): Promise<RoomReservation> {
  const urlBase = `${BASE}/rooms/reservation/`;
  const url = urlBase + (dto.isWholeDay ? 'daily' : 'hourly');

  const json = await safeFetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(dto),
  });
  return mapRoomReservation(json as Record<string, unknown>);
}

export async function deleteReservation(id: number): Promise<void> {
  const url = `${BASE}/rooms/reservation/delete/${id}`;
  await safeFetch(url, { method: 'DELETE' });
}
