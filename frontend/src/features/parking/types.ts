// Parking feature DTOs aligned with backend Swagger
// Backend shapes (as returned by the API)

import { type DateFromBackend } from '@/common/types/types';

export interface ParkingSpotEntryDto {
  userId: number;
  date: DateFromBackend;
  id: number;
}

export interface ParkingSpotReservationCreateRequestDto {
  date: DateFromBackend;
}

export interface ParkingSpotReservationCreateResponseDto {
  userId: number;
  date: DateFromBackend;
  id: number;
  isReservation: boolean;
}

export interface ParkingSpotAmountResponseDto {
  numberOfParkingSpaces: number;
}

export interface ParkingSpotReservationGetResponseDto {
  reservations: ParkingSpotEntryDto[];
  waitingQueue: ParkingSpotEntryDto[];
}

export interface ParkingReservationDto {
  id?: number;
  userId: number;
  date: DateFromBackend;
}

export interface ParkingWaitingQueueEntryDto {
  id?: number;
  userId: number;
  date: DateFromBackend;
}
