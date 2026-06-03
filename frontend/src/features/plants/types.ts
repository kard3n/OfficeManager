// Plant feature DTOs aligned with backend Swagger
// Backend shapes (as returned by the API)

import { type DateFromBackend } from '@/common/types/types';

export interface PlantsOverview {
  myPlantsCount: number;
  waterTodayCount: number;
  fertilizeSoonCount: number;
  waterSoonCount: number;
}

export interface Plant {
  id: string;
  name: string;
  location?: string;
  primaryCaretakerId?: number | null;
  wateringIntervalDays?: number | null;
  fertilizationIntervalDays?: number | null;
  lastWatered?: DateFromBackend;
  nextWater?: DateFromBackend;
  lastFertilized?: DateFromBackend;
  nextFertilize?: DateFromBackend;
}

export interface PlantServiceEntry {
  id: string;
  plantId: string;
  type: 'water' | 'fertilize' | 'other';
  date: DateFromBackend;
}

export interface PlantSubstitutionRequestDto {
  id: number;
  plantId: number;
  substituteId: number;
  startDate: DateFromBackend;
  endDate: DateFromBackend;
}

export interface PlantSubstitutionRequestsResponse {
  substitutes: PlantSubstitutionRequestDto[];
  requests: PlantSubstitutionRequestDto[];
}
