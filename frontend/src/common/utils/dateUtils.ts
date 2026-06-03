/**
 * Date utility functions
 */

import dePickerLocale from 'antd/es/date-picker/locale/de_DE';
import enPickerLocale from 'antd/es/date-picker/locale/en_US';
import type { PickerLocale } from 'antd/es/date-picker/generatePicker';
import dayjs from 'dayjs';
import type { TFunction } from 'i18next';

/**
 * Convert a JavaScript Date object to ISO date string (YYYY-MM-DD)
 * using local date values (not UTC).
 */
export const toIsoDate = (d: Date): string => {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

/**
 * Convert ISO date string back to JavaScript Date object.
 * The resulting Date will be at 00:00:00 in local time.
 */
export const fromIsoDate = (iso: string): Date => {
  // Parse as local date, not UTC
  const [year, month, day] = iso.split('-').map(Number);
  return new Date(year, month - 1, day);
};

/**
 * Extract ISO date string (YYYY-MM-DD) from either a Date or string value.
 * This handles the case where date properties might be ISO strings or Date objects.
 */
export const extractDateIso = (date: string | Date | unknown): string => {
  if (date instanceof Date) {
    return toIsoDate(date);
  }
  if (typeof date === 'string') {
    // Extract first 10 characters to handle both "2025-01-20" and "2025-01-20T10:30:00Z"
    return date.slice(0, 10);
  }
  // Fallback
  return toIsoDate(new Date());
};

/**
 * Format a date/ISO string for display with a specific style.
 */
export const formatDate = (
  date: string | Date,
  language: string,
  options?: Intl.DateTimeFormatOptions,
): string => {
  try {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    return new Intl.DateTimeFormat(language, options).format(dateObj);
  } catch {
    return typeof date === 'string' ? date : date.toISOString();
  }
};

/**
 * Get the appropriate DatePicker format string and locale based on language.
 * Used for Ant Design DatePicker components.
 */
export const getDatePickerFormat = (language: string): string => {
  return language === 'de' ? 'DD.MM.YYYY' : 'MM/DD/YYYY';
};
export const getDatePickerLocale = (language: string): PickerLocale => {
  return language === 'de' ? dePickerLocale : enPickerLocale;
};
export const getDatePickerFormatWithTime = (language: string): string => {
  return language === 'de' ? 'DD.MM.YYYY HH:mm' : 'MM/DD/YYY HH:mm';
};

/**
 * Convert a time string to total number of minutes past midnight.
 * @param time time to be converted (HH:mm format)
 */
export const timeToMinutes = (time: string): number => {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
};

/**
 * Format a time string by removing seconds (e.g. "10:30:00" → "10:30").
 * Returns empty string for falsy input.
 */
export const formatTimeNoSeconds = (time?: string | null): string => {
  if (!time) return '';
  const parts = String(time).split(':');
  if (parts.length >= 2) return `${parts[0]}:${parts[1]}`;
  return time;
};

/**
 * Convert a number of minutes past midnight to a time string (HH:mm format).
 * Reverse method of timeToMinutes.
 * @param minutes number of minutes past midnight
 */
export const minutesToTime = (minutes: number): string => {
  if (minutes > 24 * 60) {
    minutes -= 24 * 60;
  }
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;

  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
};

/**
 * Formats a date to a format that includes 'Yesterday' or 'Today'.
 *
 * @param date date to be formatted
 * @param t translation function (get by useTranslation())
 * @returns the formatted date
 */
export const relativeDate = (date: dayjs.Dayjs, t: TFunction): string => {
  if (date.isToday()) {
    return `${t('common.today')}, ${date.format('LT')}`;
  } else if (date.isYesterday()) {
    return `${t('common.yesterday')}, ${date.format('LT')}`;
  } else {
    return dayjs(date).format('LLL');
  }
};
