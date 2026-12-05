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

export class ForbiddenError extends Error {
  constructor(message = 'Forbidden') {
    super(message);
  }
}

export async function getEventById(id: number): Promise<Event | null> {
  return prisma.event.findUnique({ where: { id } });
}

export async function createEvent(input: EventInput, createdById: number): Promise<Event> {
  return prisma.event.create({
    data: {
      ...input,
      createdById,
    },
  });
}

export async function updateEvent(
  id: number,
  input: EventInput,
  actorUserId: number,
): Promise<Event | null> {
  const existing = await prisma.event.findUnique({ where: { id } });
  if (!existing) {
    return null;
  }

  if (existing.createdById !== actorUserId) {
    throw new ForbiddenError('Forbidden');
  }

  return prisma.event.update({
    where: { id },
    data: input,
  });
}

export async function deleteEvent(id: number, actorUserId: number): Promise<boolean> {
  const existing = await prisma.event.findUnique({ where: { id } });
  if (!existing) {
    return false;
  }

  if (existing.createdById !== actorUserId) {
    throw new ForbiddenError('Forbidden');
  }

  await prisma.event.delete({ where: { id } });
  return true;
}
