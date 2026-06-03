import { config } from '@/config.ts';
import logger from '@/common/logger.ts';
import {
  type ArchivedLunchEvent,
  type HasVoted,
  type LunchEvent,
  type LunchEventCreateDto,
  type LunchEventFormValues,
  type LunchEventRestaurantCandidate,
  type LunchEventStatus,
  type LunchOrder,
  type PublicLunchEvent,
  type Restaurant,
  RESTAURANT_ICON_KEYS,
  type RestaurantCreateDto,
  type RestaurantIconKey,
  validLunchEventStatuses,
} from '@/features/lunch/types.ts';
import dayjs from 'dayjs';

const BASE = config.backendUrl;

async function safeFetch(url: string, opts?: RequestInit): Promise<unknown> {
  const res = await fetch(url, { credentials: 'include', ...(opts || {}) });
  if (!res.ok) {
    const txt = await res.text().catch(() => '');
    logger.warn('lunch api non-ok', url, res.status, txt);
    throw new Error(`HTTP ${res.status}`);
  }

  if (res.status === 204) return null;

  const text = await res.text();

  try {
    return text ? JSON.parse(text) : null;
  } catch {
    logger.warn('Invalid JSON response', url, text);
    throw new Error('Invalid JSON');
  }
}

export async function fetchRestaurants(): Promise<Restaurant[]> {
  const url = `${BASE}/restaurants`;
  const json = await safeFetch(url);

  if (!Array.isArray(json)) {
    return [];
  }

  return json.map(mapRestaurant);
}

export async function createRestaurant(dto: RestaurantCreateDto): Promise<Restaurant> {
  const url = `${BASE}/restaurants`;
  const json = await safeFetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(dto),
  });
  return mapRestaurant(json as Record<string, unknown>);
}

export async function updateRestaurant(id: number, dto: RestaurantCreateDto): Promise<Restaurant> {
  const url = `${BASE}/restaurants/${id}`;
  const json = await safeFetch(url, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(dto),
  });
  return mapRestaurant(json as Record<string, unknown>);
}

export async function deleteRestaurant(id: number): Promise<Restaurant> {
  const url = `${BASE}/restaurants/${id}`;
  const json = await safeFetch(url, { credentials: 'include', method: 'DELETE' });
  return mapRestaurant(json as Record<string, unknown>);
}

export async function fetchLunchEvents(): Promise<LunchEvent[]> {
  const url = `${BASE}/lunch/events`;
  const json = await safeFetch(url);
  if (!Array.isArray(json)) {
    return [];
  }
  return json.map(mapLunchEvent);
}

export async function fetchArchivedLunchEvents(): Promise<ArchivedLunchEvent[]> {
  const url = `${BASE}/lunch/events/archived`;
  const json = await safeFetch(url);
  if (!Array.isArray(json)) {
    return [];
  }
  return json.map(mapArchivedLunchEvent);
}

export async function checkHasVoted(lunchEventId: number): Promise<HasVoted> {
  const url = `${BASE}/lunch/events/${lunchEventId}/has-voted`;
  const json = await safeFetch(url);
  return mapHasVoted(json as Record<string, unknown>);
}

export async function createLunchEvent(formValues: LunchEventFormValues): Promise<LunchEvent> {
  const dto: LunchEventCreateDto = {
    date: formValues.date.format('YYYY-MM-DD'),
    votingDeadline: formValues.votingDeadline.toISOString(),
    orderDeadline: formValues.orderDeadline.toISOString(),
    restaurantIds: formValues.restaurantIds,
    notice: formValues.notice,
  };

  const url = `${BASE}/lunch/events`;

  const json = await safeFetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(dto),
  });
  return mapLunchEvent(json as Record<string, unknown>);
}

export async function voteRestaurant(eventId: number, candidateId: number): Promise<void> {
  const url = `${BASE}/lunch/events/${eventId}/vote`;
  await safeFetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ candidateId: candidateId }),
  });
}

export async function placeOrder(eventId: number, orderItem: string): Promise<void> {
  const url = `${BASE}/lunch/events/${eventId}/order`;
  await safeFetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ orderItem: orderItem }),
  });
}

export async function cancelOwnOrder(eventId: number): Promise<void> {
  const url = `${BASE}/lunch/events/${eventId}/order`;
  await safeFetch(url, {
    method: 'DELETE',
  });
}

export async function cancelOrder(orderId: number): Promise<void> {
  const url = `${BASE}/lunch/events/orders/${orderId}`;
  await safeFetch(url, {
    method: 'DELETE',
  });
}

export async function fetchLunchEventByGuestToken(guestToken: string): Promise<PublicLunchEvent> {
  const url = `${BASE}/public/lunch/${guestToken}`;
  const json = await safeFetch(url, { credentials: 'omit' });
  return mapPublicLunchEvent(json as Record<string, unknown>);
}

export async function submitGuestOrder(
  guestToken: string,
  guestName: string,
  orderItem: string,
): Promise<void> {
  const url = `${BASE}/public/lunch/${guestToken}/order`;
  await safeFetch(url, {
    credentials: 'omit',
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      guestName: guestName,
      orderItem: orderItem,
    }),
  });
}

export async function changeLunchEventStatus(
  eventId: number,
  newStatus: LunchEventStatus,
): Promise<LunchEvent> {
  const url = `${BASE}/lunch/events/${eventId}/status?status=${newStatus}`;
  const json = await safeFetch(url, { method: 'PATCH' });
  return mapLunchEvent(json as Record<string, unknown>);
}

export async function setWinningRestaurant(
  eventId: number,
  winningRestaurantId: number,
): Promise<LunchEvent> {
  const url = `${BASE}/lunch/events/${eventId}/winning-restaurant/${winningRestaurantId}`;
  const json = await safeFetch(url, { method: 'PATCH' });
  return mapLunchEvent(json as Record<string, unknown>);
}

export async function updateLunchEventNotice(eventId: number, notice: string): Promise<LunchEvent> {
  const url = `${BASE}/lunch/events/${eventId}/notice`;
  const json = await safeFetch(url, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: notice,
  });
  return mapLunchEvent(json as Record<string, unknown>);
}

function mapRestaurant(raw: Record<string, unknown>): Restaurant {
  const id = Number(raw['id']);
  if (Number.isNaN(id)) {
    throw new Error('Invalid restaurant id');
  }

  const icon = raw['icon'];
  const safeIcon =
    typeof icon === 'string' && icon in RESTAURANT_ICON_KEYS
      ? (icon as RestaurantIconKey)
      : 'utensils';

  return {
    id: id,
    name: String(raw['name'] ?? ''),
    category: String(raw['category'] ?? ''),
    menuUrl: raw['menuUrl'] ? String(raw['menuUrl']) : undefined,
    icon: safeIcon,
  };
}

function mapLunchEvent(raw: Record<string, unknown>): LunchEvent {
  const id = Number(raw['id']);
  if (Number.isNaN(id)) {
    throw new Error('Invalid lunchEvent id');
  }

  const date = raw['date'];
  if (typeof date !== 'string') {
    throw new Error('Invalid lunchEvent date');
  }

  const votingDeadline = raw['votingDeadline'];
  if (typeof votingDeadline !== 'string') {
    throw new Error('Invalid lunchEvent votingDeadline');
  }

  const orderDeadline = raw['orderDeadline'];
  if (typeof orderDeadline !== 'string') {
    throw new Error('Invalid lunchEvent orderDeadline');
  }

  const status =
    typeof raw['status'] === 'string' && validLunchEventStatuses.includes(raw['status'] as never)
      ? (raw['status'] as LunchEventStatus)
      : 'ARCHIVED';

  const winningRestaurant =
    raw['winningRestaurant'] && typeof raw['winningRestaurant'] === 'object'
      ? mapRestaurant(raw['winningRestaurant'] as Record<string, unknown>)
      : undefined;

  const creatorId = Number(raw['creatorId']);
  if (Number.isNaN(creatorId)) {
    throw new Error('Invalid lunchEvent creatorId');
  }

  const candidates = Array.isArray(raw['candidates'])
    ? raw['candidates'].map((rawCandidate) =>
        mapRestaurantCandidate(rawCandidate as Record<string, unknown>),
      )
    : [];
  const orders = Array.isArray(raw['orders'])
    ? raw['orders'].map((rawOrder) => mapLunchOrder(rawOrder as Record<string, unknown>))
    : [];

  const notice = typeof raw['notice'] === 'string' ? raw['notice'] : undefined;

  return {
    id: id,
    date: dayjs(date, 'YYYY-MM-DD'),
    votingDeadline: dayjs(votingDeadline),
    orderDeadline: dayjs(orderDeadline),
    status: status,
    winningRestaurant: winningRestaurant,
    guestToken: String(raw['guestToken'] ?? ''),
    creatorId: creatorId,
    candidates: candidates,
    orders: orders,
    notice: notice,
  };
}

function mapArchivedLunchEvent(raw: Record<string, unknown>): ArchivedLunchEvent {
  const eventDate = raw['eventDate'];
  if (typeof eventDate !== 'string') {
    throw new Error('Invalid archivedLunchEvent eventDate');
  }

  const participantCount = Number(raw['participantCount']);
  if (Number.isNaN(participantCount)) {
    throw new Error('Invalid archivedLunchEvent participantCount');
  }

  return {
    restaurantName: String(raw['restaurantName'] ?? ''),
    eventDate: dayjs(eventDate),
    participantCount: participantCount,
  };
}

function mapPublicLunchEvent(raw: Record<string, unknown>): PublicLunchEvent {
  const id = Number(raw['id']);
  if (Number.isNaN(id)) {
    throw new Error('Invalid publicLunchEvent id');
  }

  const date = raw['date'];
  if (typeof date !== 'string') {
    throw new Error('Invalid publicLunchEvent date');
  }

  const orderDeadline = raw['orderDeadline'];
  if (typeof orderDeadline !== 'string') {
    throw new Error('Invalid publicLunchEvent orderDeadline');
  }

  const status =
    typeof raw['status'] === 'string' && validLunchEventStatuses.includes(raw['status'] as never)
      ? (raw['status'] as LunchEventStatus)
      : 'ARCHIVED';

  if (typeof raw['winningRestaurant'] !== 'object') {
    throw new Error('Invalid publicLunchEvent winningRestaurant');
  }
  const winningRestaurant = mapRestaurant(raw['winningRestaurant'] as Record<string, unknown>);

  const currentOrders = Number(raw['currentOrders']);
  if (Number.isNaN(currentOrders)) {
    throw new Error('Invalid publicLunchEvent currentOrders');
  }

  return {
    id: id,
    date: dayjs(date, 'YYYY-MM-DD'),
    orderDeadline: dayjs(orderDeadline),
    status: status,
    winningRestaurant: winningRestaurant,
    currentOrders: currentOrders,
  };
}

function mapRestaurantCandidate(raw: Record<string, unknown>): LunchEventRestaurantCandidate {
  const id = Number(raw['id']);
  if (Number.isNaN(id)) {
    throw new Error('Invalid candidate id');
  }

  const rawRestaurant = raw['restaurant'];

  if (!rawRestaurant || typeof rawRestaurant !== 'object') {
    throw new Error('Invalid API response: restaurant is missing');
  }

  const restaurant = mapRestaurant(rawRestaurant as Record<string, unknown>);

  const voteCount = Number(raw['voteCount']);
  if (Number.isNaN(voteCount)) {
    throw new Error('Invalid candidate voteCount');
  }

  return {
    id: id,
    restaurant: restaurant,
    voteCount: voteCount,
  };
}

function mapLunchOrder(raw: Record<string, unknown>): LunchOrder {
  const id = Number(raw['id']);
  if (Number.isNaN(id)) {
    throw new Error('Invalid lunchOrder id');
  }

  const userId = Number(raw['userId']);
  if (Number.isNaN(userId)) {
    throw new Error('Invalid lunchOrder userId');
  }

  const createdAt = raw['createdAt'];
  if (typeof createdAt !== 'string') {
    throw new Error('Invalid lunchOrder createdAt date');
  }

  return {
    id: id,
    userId: userId,
    guestName: String(raw['guestName'] ?? ''),
    createdAt: dayjs(createdAt),
    orderItem: String(raw['orderItem'] ?? ''),
  };
}

function mapHasVoted(raw: Record<string, unknown>): HasVoted {
  const hasVotedRaw = raw['hasVoted'];
  if (typeof hasVotedRaw !== 'boolean') {
    throw new Error('Invalid hasVoted boolean');
  }

  let candidateId: number | null = Number(raw['candidateId']);
  if (Number.isNaN(candidateId)) {
    candidateId = null;
  }

  return {
    hasVoted: Boolean(hasVotedRaw),
    candidateId: candidateId,
  };
}
