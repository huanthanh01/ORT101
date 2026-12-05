export const EVENT_CATEGORIES = [
  'Workshop',
  'Tech Talk',
  'Club',
  'Sports',
  'Career',
  'Other',
] as const;

export type EventCategory = (typeof EVENT_CATEGORIES)[number];

export interface CampusEvent {
  id: number;
  title: string;
  description: string;
  location: string;
  startTime: string;
  category: EventCategory;
  capacity: number;
  createdById: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface EventPayload {
  title: string;
  description: string;
  location: string;
  startTime: string;
  category: EventCategory;
  capacity: number;
}
