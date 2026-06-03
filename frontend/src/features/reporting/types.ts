import {
  Wrench,
  Lightbulb,
  Thermometer,
  Droplets,
  Trash2,
  Shield,
  Monitor,
  DoorOpen,
  Package,
  Coffee,
  Printer,
  Flame,
  Zap,
  Wind,
  Wifi,
  Lock,
  Car,
  Sprout,
  Leaf,
  Flower2,
  Building2,
  Utensils,
  Toilet,
  Armchair,
  BatteryLow,
  Snowflake,
  Hammer,
  Boxes,
} from 'lucide-react';
import type React from 'react';

export type IconVariant =
  | 'default'
  | 'green'
  | 'teal'
  | 'cyan'
  | 'orange'
  | 'pink'
  | 'purple'
  | 'indigo'
  | 'yellow'
  | 'red'
  | 'lime'
  | 'gray';

export type ReportIconKey =
  | 'wrench'
  | 'lightbulb'
  | 'thermometer'
  | 'droplets'
  | 'trash2'
  | 'shield'
  | 'monitor'
  | 'doorOpen'
  | 'package'
  | 'coffee'
  | 'printer'
  | 'flame'
  | 'zap'
  | 'wind'
  | 'wifi'
  | 'lock'
  | 'car'
  | 'hammer'
  | 'sprout'
  | 'leaf'
  | 'flower2'
  | 'building2'
  | 'utensils'
  | 'toilet'
  | 'armchair'
  | 'batteryLow'
  | 'snowflake'
  | 'boxes';

interface ReportIconConfig {
  component: React.ComponentType;
  variant: IconVariant;
}

export const REPORT_ICONS: Record<ReportIconKey, ReportIconConfig> = {
  wrench: { component: Wrench, variant: 'default' },
  hammer: { component: Hammer, variant: 'default' },
  car: { component: Car, variant: 'default' },
  monitor: { component: Monitor, variant: 'purple' },
  printer: { component: Printer, variant: 'purple' },
  wifi: { component: Wifi, variant: 'purple' },
  batteryLow: { component: BatteryLow, variant: 'purple' },
  shield: { component: Shield, variant: 'indigo' },
  lock: { component: Lock, variant: 'indigo' },
  building2: { component: Building2, variant: 'teal' },
  doorOpen: { component: DoorOpen, variant: 'teal' },
  armchair: { component: Armchair, variant: 'teal' },
  toilet: { component: Toilet, variant: 'teal' },
  lightbulb: { component: Lightbulb, variant: 'yellow' },
  zap: { component: Zap, variant: 'yellow' },
  thermometer: { component: Thermometer, variant: 'orange' },
  coffee: { component: Coffee, variant: 'orange' },
  utensils: { component: Utensils, variant: 'orange' },
  trash2: { component: Trash2, variant: 'red' },
  flame: { component: Flame, variant: 'red' },
  snowflake: { component: Snowflake, variant: 'cyan' },
  wind: { component: Wind, variant: 'cyan' },
  droplets: { component: Droplets, variant: 'cyan' },
  sprout: { component: Sprout, variant: 'green' },
  leaf: { component: Leaf, variant: 'green' },
  flower2: { component: Flower2, variant: 'green' },
  package: { component: Package, variant: 'lime' },
  boxes: { component: Boxes, variant: 'lime' },
};

export function getIconVariant(iconKey: string): IconVariant {
  return REPORT_ICONS[iconKey as ReportIconKey]?.variant ?? 'default';
}

export type ReportStatus = 'OPEN' | 'IN_PROGRESS' | 'CLOSED';

export interface ReportCategory {
  id: number;
  name: string;
  icon: string | null;
}

export interface ReportItem {
  id: number;
  name: string;
  categoryId: number;
}

export interface Report {
  id: number;
  itemId: number;
  description: string | null;
  status: ReportStatus;
  createdBy: number;
  handledBy: number | null;
  createdAt: string;
  closedAt: string | null;
}

export interface ReportCreateRequest {
  itemId: number;
  description?: string;
}

export interface ReportCategoryCreateRequest {
  name: string;
  icon?: string | null;
}

export interface ReportCategoryUpdateRequest {
  name: string;
  icon?: string | null;
}

export interface ReportItemCreateRequest {
  name: string;
  categoryId: number;
}

export interface ReportItemUpdateRequest {
  name: string;
  categoryId: number;
}

export interface ReportsOverview {
  openCount: number;
  inProgressCount: number;
  myResponsibleCount: number;
}
