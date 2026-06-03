import { type User, USER_ROLES, type UserRole } from '@/common/types/types';
import logger from '@/common/logger';
import { config } from '@/config';

const BASE = config.backendUrl;

async function safeFetch(url: string, opts?: RequestInit): Promise<unknown> {
  const res = await fetch(url, { credentials: 'include', ...(opts || {}) });
  if (!res.ok) {
    const txt = await res.text().catch(() => '');
    logger.warn('users api non-ok', url, res.status, txt);
    throw new Error(`HTTP ${res.status}`);
  }
  return await res.json();
}

export async function fetchAllUsers(): Promise<User[]> {
  try {
    const res = await fetch(`${BASE}/users/all`, { credentials: 'include' });
    if (!res.ok) return [];
    return (await res.json()) as User[];
  } catch (e) {
    logger.error('fetchAllUsers error', e);
    return [];
  }
}

export async function fetchAllUsersAdmin(): Promise<User[]> {
  try {
    const res = await fetch(`${BASE}/users/allDetailed`, { credentials: 'include' });
    if (!res.ok) return [];
    const json = await res.json();
    return json.map(mapUser);
  } catch (e) {
    logger.error('fetchAllUsers error', e);
    return [];
  }
}

export async function fetchCurrentUser(): Promise<User | null> {
  try {
    const res = await fetch(`${BASE}/users/me`, { credentials: 'include' });
    if (!res.ok) return null;
    const data = await res.json();
    return data as User;
  } catch (e) {
    logger.error('fetchCurrentUser error', e);
    return null;
  }
}

export async function updateCoffeeDrinkerStatus(
  userId: number,
  drinksCoffee: boolean,
): Promise<User> {
  const url = `${BASE}/users/drinksCoffeeAdmin?drinksCoffee=${drinksCoffee}&userID=${userId}`;

  const json = await safeFetch(url, { method: 'PUT' });
  return mapUser(json as Record<string, unknown>);
}

export async function addRoleToUser(userId: number, role: UserRole): Promise<User> {
  const url = `${BASE}/users/role?role=${role}&userID=${userId}`;

  const json = await safeFetch(url, { method: 'PUT' });
  return mapUser(json as Record<string, unknown>);
}

export async function removeRoleFromUser(userId: number, role: UserRole): Promise<User> {
  const url = `${BASE}/users/role?role=${role}&userID=${userId}`;

  const json = await safeFetch(url, { method: 'DELETE' });
  return mapUser(json as Record<string, unknown>);
}

function mapUser(raw: Record<string, unknown>): User {
  const id = Number(raw['id']);
  if (Number.isNaN(id)) {
    throw new Error('Invalid user id');
  }

  if (typeof raw['drinksCoffee'] !== 'boolean') {
    throw new Error('Invalid drinksCoffee value');
  }

  return {
    id: id,
    username: String(raw['username']),
    preferredUsername: String(raw['preferredUsername']),
    picture: String(raw['picture']),
    profile: String(raw['profile']),
    drinksCoffee: Boolean(raw['drinksCoffee']),
    roles: mapRoles(raw['roles']),
    exp: String(raw['exp']),
    iat: String(raw['iat']),
  };
}

function mapRoles(raw: unknown): UserRole[] {
  return Array.isArray(raw) ? raw.filter((r) => USER_ROLES.includes(r)) : [];
}
