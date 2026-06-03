import dayjs from 'dayjs';
import isSameOrBefore from 'dayjs/plugin/isSameOrBefore';
import isSameOrAfter from 'dayjs/plugin/isSameOrAfter';
import logger from '@/common/logger';
import { config } from '@/config';
import type {
  PlantsOverview,
  Plant,
  PlantSubstitutionRequestDto,
  PlantSubstitutionRequestsResponse,
} from '@/features/plants/types';

dayjs.extend(isSameOrBefore);
dayjs.extend(isSameOrAfter);

const BASE = config.backendUrl;

async function safeFetch(url: string, opts?: RequestInit) {
  try {
    const res = await fetch(url, { credentials: 'include', ...(opts || {}) });
    if (!res.ok) {
      const txt = await res.text().catch(() => '');
      logger.warn('plants api non-ok', url, res.status, txt);
      return null;
    }
    return await res.json();
  } catch (err) {
    logger.error('plants api fetch error', url, err);
    return null;
  }
}

export async function fetchPlants(): Promise<Plant[]> {
  const url = `${BASE}/plants`;
  const json = await safeFetch(url);
  if (!json) return [];
  const arr = json as unknown as Array<Record<string, unknown>>;
  return arr.map((p) => {
    const lastWatered = (p['lastWatered'] as string | null) ?? null;
    const lastFertilized = (p['lastFertilized'] as string | null) ?? null;
    const wateringInterval = (p['wateringIntervalDays'] as number | null) ?? null;
    const fertilizationInterval = (p['fertilizationIntervalDays'] as number | null) ?? null;
    const nextWater =
      lastWatered && wateringInterval
        ? dayjs(lastWatered).add(wateringInterval, 'day').format('YYYY-MM-DD')
        : undefined;
    const nextFertilize =
      lastFertilized && fertilizationInterval
        ? dayjs(lastFertilized).add(fertilizationInterval, 'day').format('YYYY-MM-DD')
        : undefined;
    return {
      id: String(p['id']),
      name: (p['name'] as string) ?? '',
      location: (p['location'] as string) ?? undefined,
      primaryCaretakerId: (p['primaryCaretakerId'] as number) ?? undefined,
      wateringIntervalDays: (p['wateringIntervalDays'] as number) ?? undefined,
      fertilizationIntervalDays: (p['fertilizationIntervalDays'] as number) ?? undefined,
      lastWatered: lastWatered ?? undefined,
      nextWater,
      lastFertilized: lastFertilized ?? undefined,
      nextFertilize,
    } as Plant;
  });
}

export async function createWatering(plantId: string | number) {
  const url = `${BASE}/plants/water`;
  return await safeFetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ plantId: Number(plantId) }),
  });
}

export async function fertilizePlant(plantId: string | number) {
  const url = `${BASE}/plants/fertilize`;
  return await safeFetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ plantId: Number(plantId) }),
  });
}

export async function createPlant(body: Record<string, unknown>) {
  const url = `${BASE}/plants/create`;
  return await safeFetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

export async function updatePlant(body: Record<string, unknown>) {
  const url = `${BASE}/plants/update`;
  return await safeFetch(url, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

export async function deletePlant(plantId: string | number) {
  const url = `${BASE}/plants/${Number(plantId)}`;
  return await safeFetch(url, { method: 'DELETE' });
}

export async function acceptSubstitution(substitutionId: number) {
  const url = `${BASE}/plants/substitution/accept`;
  return await safeFetch(url, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ substitutionId }),
  });
}

export async function requestSubstitution(body: Record<string, unknown>) {
  const url = `${BASE}/plants/substitution/request`;
  return await safeFetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

export async function getPlantSubstitutionRequests(): Promise<PlantSubstitutionRequestsResponse> {
  const url = `${BASE}/plants/substitution/own`;
  const json = await safeFetch(url);
  if (!json) return { substitutes: [], requests: [] };

  const data = json as Partial<PlantSubstitutionRequestsResponse>;
  return {
    substitutes: Array.isArray(data.substitutes)
      ? (data.substitutes as PlantSubstitutionRequestDto[])
      : [],
    requests: Array.isArray(data.requests) ? (data.requests as PlantSubstitutionRequestDto[]) : [],
  };
}

export async function getOutgoingSubstitutionRequests(): Promise<PlantSubstitutionRequestDto[]> {
  const url = `${BASE}/plants/substitution/outgoing`;
  const json = await safeFetch(url);
  if (!json) return [];
  return Array.isArray(json) ? (json as PlantSubstitutionRequestDto[]) : [];
}

export async function rejectSubstitution(substitutionId: number) {
  const url = `${BASE}/plants/substitution/reject`;
  return await safeFetch(url, {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ substitutionId }),
  });
}

export async function fetchPlantsOverview(): Promise<PlantsOverview> {
  const [plants, subsData] = await Promise.all([fetchPlants(), getPlantSubstitutionRequests()]);

  // get current user to calculate "my" plants
  let currentUserId: number | null = null;
  try {
    const me = await safeFetch(`${BASE}/users/me`);
    if (me && me.id != null) currentUserId = Number(me.id);
  } catch (e) {
    logger.error('fetchPlantsOverview: fetching current user failed', e);
  }

  const today = dayjs().startOf('day');
  const endIn3 = dayjs().add(3, 'day').endOf('day');
  const endIn7 = dayjs().add(7, 'day').endOf('day');

  // Filter active substitutes (today is within start and end date)
  const activeSubstitutes = subsData.substitutes.filter((s) => {
    const start = dayjs(s.startDate).startOf('day');
    const end = dayjs(s.endDate).startOf('day');
    return today.isSameOrAfter(start) && today.isSameOrBefore(end);
  });

  // Check if user is substitute for a plant on a given date
  // For overdue tasks (date in the past), check if user is substitute today
  const isResponsibleForPlantOnDate = (plant: Plant, dateStr: string | undefined): boolean => {
    if (!currentUserId) return false;

    // User is primary caretaker
    if (Number(plant.primaryCaretakerId) === Number(currentUserId)) {
      return true;
    }

    // Check substitution
    if (!dateStr) return false;
    const taskDate = dayjs(dateStr).startOf('day');
    // For overdue tasks, check if user is substitute today
    const checkDate = taskDate.isBefore(today) ? today : taskDate;

    return subsData.substitutes.some((s) => {
      if (s.plantId !== Number(plant.id)) return false;
      if (s.substituteId !== Number(currentUserId)) return false;
      const start = dayjs(s.startDate).startOf('day');
      const end = dayjs(s.endDate).startOf('day');
      return checkDate.isSameOrAfter(start) && checkDate.isSameOrBefore(end);
    });
  };

  // My plants: owned + currently substituting
  const ownedPlants =
    currentUserId != null
      ? plants.filter((p) => Number(p.primaryCaretakerId) === Number(currentUserId))
      : [];
  const substitutePlantIds = activeSubstitutes.map((s) => s.plantId);
  const substitutePlants = plants.filter(
    (p) => substitutePlantIds.includes(Number(p.id)) && !ownedPlants.some((op) => op.id === p.id),
  );
  const myPlants = [...ownedPlants, ...substitutePlants];
  const myPlantsCount = myPlants.length;

  // waterToday: plants with nextWater on or before today where user is responsible
  const waterTodayCount = plants.filter(
    (p) =>
      p.nextWater &&
      dayjs(p.nextWater).startOf('day').isSameOrBefore(today) &&
      isResponsibleForPlantOnDate(p, p.nextWater),
  ).length;

  // waterSoon: plants with nextWater after today and within next 3 days where user is responsible
  const waterSoonCount = plants.filter(
    (p) =>
      p.nextWater &&
      dayjs(p.nextWater).startOf('day').isAfter(today) &&
      dayjs(p.nextWater).isBefore(endIn3) &&
      isResponsibleForPlantOnDate(p, p.nextWater),
  ).length;

  // fertilizeSoon: plants with nextFertilize on or before today+7 where user is responsible
  const fertilizeSoonCount = plants.filter(
    (p) =>
      p.nextFertilize &&
      dayjs(p.nextFertilize).startOf('day').isSameOrBefore(endIn7) &&
      isResponsibleForPlantOnDate(p, p.nextFertilize),
  ).length;

  return { myPlantsCount, waterTodayCount, fertilizeSoonCount, waterSoonCount };
}
