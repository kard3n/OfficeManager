import logger from '@/common/logger';
import { config } from '@/config';
import type {
  Report,
  ReportStatus,
  ReportCategory,
  ReportItem,
  ReportCreateRequest,
  ReportCategoryCreateRequest,
  ReportCategoryUpdateRequest,
  ReportItemCreateRequest,
  ReportItemUpdateRequest,
  ReportsOverview,
} from '@/features/reporting/types';

const BASE = config.backendUrl;

async function safeFetch<T>(url: string, opts?: RequestInit): Promise<T | null> {
  try {
    const res = await fetch(url, { credentials: 'include', ...(opts || {}) });
    if (!res.ok) {
      const txt = await res.text().catch(() => '');
      logger.warn('reports api non-ok', url, res.status, txt);
      return null;
    }
    const text = await res.text();
    if (!text) return null;
    return JSON.parse(text) as T;
  } catch (err) {
    logger.error('reports api fetch error', url, err);
    return null;
  }
}

async function safeDelete(url: string): Promise<boolean> {
  try {
    const res = await fetch(url, { credentials: 'include', method: 'DELETE' });
    if (!res.ok) {
      const txt = await res.text().catch(() => '');
      logger.warn('reports api non-ok', url, res.status, txt);
      return false;
    }
    return true;
  } catch (err) {
    logger.error('reports api fetch error', url, err);
    return false;
  }
}

// ---------------------------------------------------------------------------
// Reports
// ---------------------------------------------------------------------------

export async function fetchReports(status?: ReportStatus): Promise<Report[]> {
  const url = status ? `${BASE}/reports?status=${status}` : `${BASE}/reports`;
  return (await safeFetch<Report[]>(url)) ?? [];
}

export async function createReport(request: ReportCreateRequest): Promise<Report | null> {
  return await safeFetch<Report>(`${BASE}/reports`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
  });
}

export async function deleteReport(reportId: number): Promise<boolean> {
  return await safeDelete(`${BASE}/reports/${reportId}`);
}

export async function assignReport(reportId: number): Promise<Report | null> {
  return await safeFetch<Report>(`${BASE}/reports/${reportId}/assign`, { method: 'PATCH' });
}

export async function resolveReport(reportId: number): Promise<Report | null> {
  return await safeFetch<Report>(`${BASE}/reports/${reportId}/resolve`, { method: 'PATCH' });
}

// ---------------------------------------------------------------------------
// Categories
// ---------------------------------------------------------------------------

export async function fetchCategoriesList(): Promise<ReportCategory[]> {
  return (await safeFetch<ReportCategory[]>(`${BASE}/reports/categories`)) ?? [];
}

export async function createCategory(
  request: ReportCategoryCreateRequest,
): Promise<ReportCategory | null> {
  return await safeFetch<ReportCategory>(`${BASE}/reports/categories`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
  });
}

export async function updateCategory(
  id: number,
  request: ReportCategoryUpdateRequest,
): Promise<ReportCategory | null> {
  return await safeFetch<ReportCategory>(`${BASE}/reports/categories/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
  });
}

export async function deleteCategory(id: number): Promise<boolean> {
  return await safeDelete(`${BASE}/reports/categories/${id}`);
}

// ---------------------------------------------------------------------------
// Items
// ---------------------------------------------------------------------------

export async function fetchAllItems(): Promise<ReportItem[]> {
  return (await safeFetch<ReportItem[]>(`${BASE}/reports/items/all`)) ?? [];
}

export async function createItem(request: ReportItemCreateRequest): Promise<ReportItem | null> {
  return await safeFetch<ReportItem>(`${BASE}/reports/items`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
  });
}

export async function updateItem(
  id: number,
  request: ReportItemUpdateRequest,
): Promise<ReportItem | null> {
  return await safeFetch<ReportItem>(`${BASE}/reports/items/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
  });
}

export async function deleteItem(id: number): Promise<boolean> {
  return await safeDelete(`${BASE}/reports/items/${id}`);
}

// ---------------------------------------------------------------------------
// Overview
// ---------------------------------------------------------------------------

export async function fetchReportsOverview(): Promise<ReportsOverview> {
  const reports = await fetchReports();

  let currentUserId: number | null = null;
  try {
    const me = await safeFetch<{ id: number }>(`${BASE}/users/me`);
    if (me?.id != null) currentUserId = me.id;
  } catch (e) {
    logger.error('fetchReportsOverview: fetching current user failed', e);
  }

  const openCount = reports.filter((r) => r.status === 'OPEN').length;
  const inProgressCount = reports.filter((r) => r.status === 'IN_PROGRESS').length;
  const myResponsibleCount = currentUserId
    ? reports.filter((r) => r.status === 'IN_PROGRESS' && r.handledBy === currentUserId).length
    : 0;

  return { openCount, inProgressCount, myResponsibleCount };
}
