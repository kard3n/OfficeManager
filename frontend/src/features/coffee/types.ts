// Coffee feature DTOs aligned with backend Swagger
// Backend shapes (as returned by the API)

import { type DateFromBackend } from '@/common/types/types';

export interface CoffeeTaskDto {
  userId: number;
  date: DateFromBackend;
}

export interface CoffeeSwitchRequestDto {
  id: number;
  offeredTask?: CoffeeTaskDto;
  requestedTask?: CoffeeTaskDto;
}
