import type { Event } from '@prisma/client';
import { prisma } from '../lib/prisma';

export interface EventInput {
  title: string;
  description: string;
  location: string;
  startTime: Date;
  category: string;
  capacity: number;
}

export interface EventFilter {
  category?: string;
  q?: string;
}

export async function listEvents(filter: EventFilter = {}): Promise<Event[]> {
  const category = filter.category?.trim();
  const query = filter.q?.trim().toLowerCase();

  const events = await prisma.event.findMany({
    where: category ? { category } : undefined,
    orderBy: { startTime: 'asc' },
  });

  if (!query) {
    return events;
  }

  return events.filter(
    (event) =>
      event.title.toLowerCase().includes(query) ||
      event.location.toLowerCase().includes(query) ||
      event.description.toLowerCase().includes(query),
  );
}

export async function getEventById(id: number): Promise<Event | null> {
  return prisma.event.findUnique({ where: { id } });
}

export async function createEvent(input: EventInput): Promise<Event> {
  return prisma.event.create({ data: input });
}

export async function updateEvent(id: number, input: EventInput): Promise<Event | null> {
  const existing = await prisma.event.findUnique({ where: { id } });
  if (!existing) {
    return null;
  }

  return prisma.event.update({
    where: { id },
    data: input,
  });
}

export async function deleteEvent(id: number): Promise<boolean> {
  const existing = await prisma.event.findUnique({ where: { id } });
  if (!existing) {
    return false;
  }

  await prisma.event.delete({ where: { id } });
  return true;
}
