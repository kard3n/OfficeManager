// Common shared types used across the frontend application.

// User
export interface User {
  id?: number;
  username?: string; // Use this value to display the user's name
  preferredUsername?: string;
  picture?: string;
  profile?: string;
  drinksCoffee?: boolean;
  roles?: UserRole[];
  // Optional token fields (not usually required in UI) kept for completeness
  exp?: string;
  iat?: string;
}

// RequestItem
export type RequestItem = {
  id: string;
  title: string;
  descriptionTitle: string;
  description: string;
  kind: 'coffee' | 'plant';
  icon: React.ReactNode;
  variant: 'default' | 'green' | 'orange' | 'purple';
};

// DateFromBackend
/*
 * A simple alias for date values coming from the backend. The app commonly
 * stores dates as ISO strings ("YYYY-MM-DD").
 */
export type DateFromBackend = string;

/**
 * These values must match the enum definition in the backend (de.itestra.office_manager.model.Role).
 * Should be expanded if roles are added in the future.
 */
export type UserRole =
  | 'ROLE_ADMIN'
  | 'ROLE_USER'
  | 'ROLE_LUNCH_RESPONSIBLE'
  | 'ROLE_REPORTS_RESPONSIBLE';

/**
 * List of all valid user roles
 */
export const USER_ROLES: UserRole[] = [
  'ROLE_ADMIN',
  'ROLE_USER',
  'ROLE_LUNCH_RESPONSIBLE',
  'ROLE_REPORTS_RESPONSIBLE',
];

/**
 * i18n keys of all user roles. This is used to display the roles in a readable format.
 */
export const ROLE_I18N_KEYS: Record<UserRole, string> = {
  ROLE_ADMIN: 'userManagement.role.admin',
  ROLE_USER: 'userManagement.role.user',
  ROLE_LUNCH_RESPONSIBLE: 'userManagement.role.lunchResponsible',
  ROLE_REPORTS_RESPONSIBLE: 'userManagement.role.reportsResponsible',
};
