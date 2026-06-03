// frontend/src/features/parking/api.ts
// Skeleton API wrapper

import { config } from '@/config';
import type { ParkingReservationDto, ParkingWaitingQueueEntryDto } from '@/features/parking/types';
import logger from '@/common/logger';

const BASE = config.backendUrl;

export async function getSpaces(): Promise<number | null> {
  const url = `${BASE}/parking/getSpaces`;
  try {
    const res = await fetch(url, { credentials: 'include' });
    if (!res.ok) {
      logger.warn('getSpaces: non-ok response', res.status, await res.text());
      return null;
    }
    const json = await res.json();
    return (json?.numberOfParkingSpaces ?? null) as number | null;
  } catch (err) {
    logger.error('getSpaces: fetch error', err);
    return null;
  }
}

export async function getReservations(dateIso: string): Promise<{
  reservations: ParkingReservationDto[];
  waitingQueue: ParkingWaitingQueueEntryDto[];
} | null> {
  const url = `${BASE}/parking/getReservations?date=${encodeURIComponent(dateIso)}`;
  try {
    const res = await fetch(url, { credentials: 'include' });
    if (!res.ok) {
      logger.warn('getReservations: non-ok response', res.status, await res.text());
      return null;
    }
    const json = await res.json();
    return {
      reservations: json?.reservations ?? [],
      waitingQueue: json?.waitingQueue ?? [],
    };
  } catch (err) {
    logger.error('getReservations: fetch error', err);
    return null;
  }
}

export async function getActivePersonalReservations(): Promise<{
  reservations: ParkingReservationDto[];
  waitingQueue: ParkingWaitingQueueEntryDto[];
} | null> {
  const url = `${BASE}/parking/getActivePersonalReservations`;
  try {
    const res = await fetch(url, { credentials: 'include' });
    if (!res.ok) {
      logger.warn('getActivePersonalReservations: non-ok response', res.status, await res.text());
      return null;
    }
    const json = await res.json();
    return {
      reservations: json?.reservations ?? [],
      waitingQueue: json?.waitingQueue ?? [],
    };
  } catch (err) {
    logger.error('getActivePersonalReservations: fetch error', err);
    return null;
  }
}

export async function createReservation(dateIso: string): Promise<Record<string, unknown> | null> {
  const url = `${BASE}/parking/createReservation`;
  try {
    const res = await fetch(url, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ date: dateIso }),
    });
    if (!res.ok) {
      logger.warn('createReservation: non-ok response', res.status, await res.text());
      return null;
    }
    return await res.json();
  } catch (err) {
    logger.error('createReservation: fetch error', err);
    return null;
  }
}

export async function deleteReservation(
  reservationId: number,
): Promise<Record<string, unknown> | null> {
  const url = `${BASE}/parking/deleteReservation?reservationId=${encodeURIComponent(reservationId)}`;
  try {
    const res = await fetch(url, { method: 'DELETE', credentials: 'include' });
    if (!res.ok) {
      logger.warn('deleteReservation: non-ok response', res.status, await res.text());
      return null;
    }
    return await res.json();
  } catch (err) {
    logger.error('deleteReservation: fetch error', err);
    return null;
  }
}

export async function deleteWaitingQueueEntry(
  reservationId: number,
): Promise<Record<string, unknown> | null> {
  const url = `${BASE}/parking/deleteWaitingQueueEntry?reservationId=${encodeURIComponent(reservationId)}`;
  try {
    const res = await fetch(url, { method: 'DELETE', credentials: 'include' });
    if (!res.ok) {
      logger.warn('deleteWaitingQueueEntry: non-ok response', res.status, await res.text());
      return null;
    }
    return await res.json();
  } catch (err) {
    logger.error('deleteWaitingQueueEntry: fetch error', err);
    return null;
  }
}

export async function getReservationCountInRange(
  startDateIso: string,
  endDateIso: string,
): Promise<Record<string, number> | null> {
  const url = `${BASE}/parking/reservations/count?startDate=${encodeURIComponent(startDateIso)}&endDate=${encodeURIComponent(endDateIso)}`;
  try {
    const res = await fetch(url, { credentials: 'include' });
    if (!res.ok) {
      logger.warn('getReservationCountInRange: non-ok response', res.status, await res.text());
      return null;
    }
    const json = await res.json();
    return json as Record<string, number>;
  } catch (err) {
    logger.error('getReservationCountInRange: fetch error', err);
    return null;
  }
}
