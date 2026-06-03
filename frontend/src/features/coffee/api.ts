// frontend/src/features/coffee/api.ts
// API wrapper for coffee-related endpoints

import { config } from '@/config';
import type { CoffeeTaskDto, CoffeeSwitchRequestDto } from '@/features/coffee/types';
import logger from '@/common/logger';
import type { Dayjs } from 'dayjs';

const BASE = config.backendUrl;

export async function getCoffeeTasksInRange(
  startDateIso: string,
  endDateIso: string,
): Promise<CoffeeTaskDto[] | null> {
  const url = `${BASE}/coffee/tasks?startDate=${encodeURIComponent(startDateIso)}&endDate=${encodeURIComponent(endDateIso)}`;
  try {
    const res = await fetch(url, { credentials: 'include' });
    if (!res.ok) {
      logger.warn('getCoffeeTasksInRange: non-ok response', res.status, await res.text());
      return null;
    }
    const json = await res.json();
    return json as CoffeeTaskDto[];
  } catch (err) {
    logger.error('getCoffeeTasksInRange: fetch error', err);
    return null;
  }
}

export async function getCoffeeDrinkers(): Promise<number[] | null> {
  const url = `${BASE}/users/coffeeDrinkers`;
  try {
    const res = await fetch(url, { credentials: 'include' });
    if (!res.ok) {
      logger.warn('getCoffeeDrinkers: non-ok response', res.status, await res.text());
      return null;
    }
    const json = await res.json();
    return Array.isArray(json) ? (json as number[]) : null;
  } catch (err) {
    logger.error('getCoffeeDrinkers: fetch error', err);
    return null;
  }
}

export async function getCoffeeSwitchRequests(): Promise<CoffeeSwitchRequestDto[] | null> {
  const url = `${BASE}/coffee/switch/all`;
  try {
    const res = await fetch(url, { method: 'POST', credentials: 'include' });
    if (!res.ok) {
      logger.warn('getCoffeeSwitchRequests: non-ok response', res.status, await res.text());
      return null;
    }
    const json = await res.json();
    return Array.isArray(json) ? (json as CoffeeSwitchRequestDto[]) : null;
  } catch (err) {
    logger.error('getCoffeeSwitchRequests: fetch error', err);
    return null;
  }
}

export async function acceptCoffeeSwitchRequest(
  id: number,
): Promise<CoffeeSwitchRequestDto | null> {
  const url = `${BASE}/coffee/switch/accept?id=${id}`;
  try {
    const res = await fetch(url, { method: 'PUT', credentials: 'include' });
    if (!res.ok) {
      logger.warn('acceptCoffeeSwitchRequest: non-ok response', res.status, await res.text());
      return null;
    }
    const json = await res.json();
    return json as CoffeeSwitchRequestDto;
  } catch (err) {
    logger.error('acceptCoffeeSwitchRequest: fetch error', err);
    return null;
  }
}

export async function rejectCoffeeSwitchRequest(
  id: number,
): Promise<CoffeeSwitchRequestDto | null> {
  const url = `${BASE}/coffee/switch/reject?id=${id}`;
  try {
    const res = await fetch(url, { method: 'DELETE', credentials: 'include' });
    if (!res.ok) {
      logger.warn('rejectCoffeeSwitchRequest: non-ok response', res.status, await res.text());
      return null;
    }
    const json = await res.json();
    return json as CoffeeSwitchRequestDto;
  } catch (err) {
    logger.error('rejectCoffeeSwitchRequest: fetch error', err);
    return null;
  }
}

export async function requestCoffeeSwitchRequest(
  offeredDate: string,
  requestedDate: string,
): Promise<CoffeeSwitchRequestDto | null> {
  const url = `${BASE}/coffee/switch/request`;
  try {
    const res = await fetch(url, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ offeredDate, requestedDate }),
    });
    if (!res.ok) {
      logger.warn('requestCoffeeSwitchRequest: non-ok response', res.status, await res.text());
      return null;
    }
    const json = await res.json();
    return json as CoffeeSwitchRequestDto;
  } catch (err) {
    logger.error('requestCoffeeSwitchRequest: fetch error', err);
    return null;
  }
}

export async function recalculateCoffeeTasks(
  startDate: Dayjs,
  endDate: Dayjs,
): Promise<CoffeeTaskDto[] | null> {
  const url = `${BASE}/coffee/recalculate?startDate=${startDate.format('YYYY-MM-DD')}&endDate=${endDate.format('YYYY-MM-DD')}`;
  try {
    const res = await fetch(url, { method: 'PUT', credentials: 'include' });
    if (!res.ok) {
      logger.warn('recalculateCoffeeTasks: non-ok response', res.status, await res.text());
      return null;
    }
    const json = await res.json();
    return json as CoffeeTaskDto[];
  } catch (err) {
    logger.error('recalculateCoffeeTasks: fetch error', err);
    return null;
  }
}
