import type { Dayjs } from 'dayjs';
import {
  Apple,
  Beef,
  CakeSlice,
  ChefHat,
  Croissant,
  Fish,
  Hamburger,
  Pizza,
  Salad,
  Sandwich,
  Soup,
  Utensils,
  Vegan,
} from 'lucide-react';
import type { DateFromBackend } from '@/common/types/types.ts';

export type LunchOverview = {
  nrVotingEvents: number;
  nrOrderingEvents: number;
  nrClosedEvents: number;
};

export type Restaurant = {
  id: number;
  name: string;
  menuUrl?: string;
  category: string;
  icon: RestaurantIconKey;
};

export type RestaurantCreateDto = {
  name: string;
  category: string;
  menuUrl?: string;
  icon: string;
};

export const validLunchEventStatuses = ['VOTING', 'ORDERING', 'CLOSED', 'ARCHIVED'] as const;
export type LunchEventStatus = (typeof validLunchEventStatuses)[number];

export type LunchEvent = {
  id: number;
  date: Dayjs;
  votingDeadline: Dayjs;
  orderDeadline: Dayjs;
  status: LunchEventStatus;
  winningRestaurant?: Restaurant;
  guestToken: string;
  creatorId: number;
  candidates: LunchEventRestaurantCandidate[];
  orders: LunchOrder[];
  notice?: string;
};

export type ArchivedLunchEvent = {
  restaurantName: string;
  eventDate: Dayjs;
  participantCount: number;
};

// This is used for the guest orders and contains less info that should not be exposed to the public
export type PublicLunchEvent = {
  id: number;
  date: Dayjs;
  orderDeadline: Dayjs;
  status: LunchEventStatus;
  winningRestaurant: Restaurant;
  currentOrders: number;
};

export type LunchEventFormValues = {
  date: Dayjs;
  votingDeadline: Dayjs;
  orderDeadline: Dayjs;
  restaurantIds: number[];
  notice?: string;
};

export type LunchEventCreateDto = {
  date: DateFromBackend;
  votingDeadline: string;
  orderDeadline: string;
  restaurantIds: number[];
  notice?: string;
};

export type PollFormValues = {
  candidateId: number;
};

export type OrderFormValues = {
  orderItem: string;
};

export type GuestOrderFormValues = {
  guestName: string;
  orderItem: string;
};

export type LunchOrder = {
  id: number;
  userId: number;
  guestName: string;
  createdAt: Dayjs;
  orderItem: string;
};

export type LunchEventRestaurantCandidate = {
  id: number;
  restaurant: Restaurant;
  voteCount: number;
};

export type HasVoted = {
  hasVoted: boolean;
  candidateId: number | null;
};

/**
 * List of all supported icons for restaurants.
 * If additional icons should be selectable, they just have to be added to this list.
 * If a restaurant has an unknown icon, Utensils will be displayed usually.
 */
export const RESTAURANT_ICON_KEYS = {
  apple: Apple,
  beef: Beef,
  cakeSlice: CakeSlice,
  chefHat: ChefHat,
  croissant: Croissant,
  fish: Fish,
  hamburger: Hamburger,
  pizza: Pizza,
  salad: Salad,
  sandwich: Sandwich,
  soup: Soup,
  utensils: Utensils,
  vegan: Vegan,
};

export type RestaurantIconKey = keyof typeof RESTAURANT_ICON_KEYS;
