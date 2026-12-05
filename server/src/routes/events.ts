import { Router } from 'express';
import { z } from 'zod';
import { requireAuth, type AuthenticatedRequest } from '../lib/auth';
import {
  createEvent,
  deleteEvent,
  ForbiddenError,
  getEventById,
  listEvents,
  updateEvent,
} from '../services/event-service';

export const EVENT_CATEGORIES = [
  'Workshop',
  'Tech Talk',
  'Club',
  'Sports',
  'Career',
  'Other',
] as const;

const eventBodySchema = z.object({
  title: z
    .string({ required_error: 'Title is required' })
    .trim()
    .min(1, 'Title is required')
    .max(120, 'Title must be at most 120 characters'),
  description: z
    .string()
    .trim()
    .max(1000, 'Description must be at most 1000 characters')
    .optional()
    .default(''),
  location: z
    .string({ required_error: 'Location is required' })
    .trim()
    .min(1, 'Location is required')
    .max(120, 'Location must be at most 120 characters'),
  startTime: z
    .string({ required_error: 'Start time is required' })
    .min(1, 'Start time is required')
    .refine((value) => !Number.isNaN(Date.parse(value)), {
      message: 'Start time must be a valid ISO date',
    })
    .transform((value) => new Date(value)),
  category: z.enum(EVENT_CATEGORIES, {
    errorMap: () => ({
      message: `Category must be one of: ${EVENT_CATEGORIES.join(', ')}`,
    }),
  }),
  capacity: z.coerce
    .number({ invalid_type_error: 'Capacity must be a number' })
    .int('Capacity must be a whole number')
    .min(1, 'Capacity must be at least 1')
    .max(5000, 'Capacity must be at most 5000'),
});

const eventIdSchema = z.coerce
  .number()
  .int('Event ID must be a positive integer')
  .positive('Event ID must be a positive integer');

export const eventsRouter = Router();

eventsRouter.get('/', async (req, res, next) => {
  try {
    const category = typeof req.query.category === 'string' ? req.query.category : undefined;
    const q = typeof req.query.q === 'string' ? req.query.q : undefined;
    const events = await listEvents({ category, q });
    res.json(events);
  } catch (err) {
    next(err);
  }
});

eventsRouter.get('/:id', async (req, res, next) => {
  try {
    const parsedId = eventIdSchema.safeParse(req.params.id);
    if (!parsedId.success) {
      res.status(400).json({ error: parsedId.error.issues[0]?.message ?? 'Invalid event ID' });
      return;
    }

    const event = await getEventById(parsedId.data);
    if (!event) {
      res.status(404).json({ error: 'Event not found' });
      return;
    }

    res.json(event);
  } catch (err) {
    next(err);
  }
});

eventsRouter.post('/', requireAuth, async (req: AuthenticatedRequest, res, next) => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ error: 'Authentication required' });
      return;
    }

    const parsed = eventBodySchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid event payload' });
      return;
    }

    const created = await createEvent(parsed.data, userId);
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
});

eventsRouter.put('/:id', requireAuth, async (req: AuthenticatedRequest, res, next) => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ error: 'Authentication required' });
      return;
    }

    const parsedId = eventIdSchema.safeParse(req.params.id);
    if (!parsedId.success) {
      res.status(400).json({ error: parsedId.error.issues[0]?.message ?? 'Invalid event ID' });
      return;
    }

    const parsedBody = eventBodySchema.safeParse(req.body);
    if (!parsedBody.success) {
      res.status(400).json({ error: parsedBody.error.issues[0]?.message ?? 'Invalid event payload' });
      return;
    }

    const updated = await updateEvent(parsedId.data, parsedBody.data, userId);
    if (!updated) {
      res.status(404).json({ error: 'Event not found' });
      return;
    }

    res.json(updated);
  } catch (err) {
    if (err instanceof ForbiddenError) {
      res.status(403).json({ error: err.message });
      return;
    }
    next(err);
  }
});

eventsRouter.delete('/:id', requireAuth, async (req: AuthenticatedRequest, res, next) => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ error: 'Authentication required' });
      return;
    }

    const parsedId = eventIdSchema.safeParse(req.params.id);
    if (!parsedId.success) {
      res.status(400).json({ error: parsedId.error.issues[0]?.message ?? 'Invalid event ID' });
      return;
    }

    const deleted = await deleteEvent(parsedId.data, userId);
    if (!deleted) {
      res.status(404).json({ error: 'Event not found' });
      return;
    }

    res.status(204).send();
  } catch (err) {
    if (err instanceof ForbiddenError) {
      res.status(403).json({ error: err.message });
      return;
    }
    next(err);
  }
});
