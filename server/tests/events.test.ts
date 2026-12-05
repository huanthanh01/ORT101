import { beforeEach, afterAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app';
import { prisma } from '../src/lib/prisma';

const app = createApp();

const validEvent = {
  title: 'AI Engineering Workshop',
  description: 'Hands-on session on specs and coding agents.',
  location: 'Room B204',
  startTime: '2026-12-20T09:00:00.000Z',
  category: 'Workshop',
  capacity: 40,
};

beforeEach(async () => {
  await prisma.event.deleteMany();
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe('Events API', () => {
  it('returns health status', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
  });

  it('creates, reads, updates, and deletes an event', async () => {
    const createRes = await request(app).post('/api/events').send(validEvent);
    expect(createRes.status).toBe(201);
    expect(createRes.body.id).toBeTypeOf('number');
    expect(createRes.body.title).toBe(validEvent.title);

    const eventId: number = createRes.body.id;

    const listRes = await request(app).get('/api/events');
    expect(listRes.status).toBe(200);
    expect(listRes.body).toHaveLength(1);

    const getRes = await request(app).get(`/api/events/${eventId}`);
    expect(getRes.status).toBe(200);
    expect(getRes.body.location).toBe('Room B204');

    const updateRes = await request(app)
      .put(`/api/events/${eventId}`)
      .send({ ...validEvent, title: 'Updated AI Workshop', capacity: 60 });
    expect(updateRes.status).toBe(200);
    expect(updateRes.body.title).toBe('Updated AI Workshop');
    expect(updateRes.body.capacity).toBe(60);

    const deleteRes = await request(app).delete(`/api/events/${eventId}`);
    expect(deleteRes.status).toBe(204);

    const afterDeleteRes = await request(app).get(`/api/events/${eventId}`);
    expect(afterDeleteRes.status).toBe(404);
    expect(afterDeleteRes.body).toEqual({ error: 'Event not found' });
  });

  it('returns 400 with { error } for invalid payloads', async () => {
    const emptyTitleRes = await request(app)
      .post('/api/events')
      .send({ ...validEvent, title: '   ' });
    expect(emptyTitleRes.status).toBe(400);
    expect(emptyTitleRes.body).toEqual({ error: 'Title is required' });

    const invalidCapacityRes = await request(app)
      .post('/api/events')
      .send({ ...validEvent, capacity: 0 });
    expect(invalidCapacityRes.status).toBe(400);
    expect(invalidCapacityRes.body).toEqual({ error: 'Capacity must be at least 1' });
  });

  it('filters events by category and search keyword', async () => {
    await request(app).post('/api/events').send(validEvent);
    await request(app)
      .post('/api/events')
      .send({
        ...validEvent,
        title: 'Guitar Club Jam',
        location: 'Student Lounge',
        category: 'Club',
      });

    const workshopRes = await request(app).get('/api/events?category=Workshop');
    expect(workshopRes.status).toBe(200);
    expect(workshopRes.body).toHaveLength(1);
    expect(workshopRes.body[0].title).toBe('AI Engineering Workshop');

    const searchRes = await request(app).get('/api/events?q=lounge');
    expect(searchRes.status).toBe(200);
    expect(searchRes.body).toHaveLength(1);
    expect(searchRes.body[0].title).toBe('Guitar Club Jam');
  });

  it('returns 400 for non-numeric event ID', async () => {
    const res = await request(app).get('/api/events/not-a-number');
    expect(res.status).toBe(400);
    expect(res.body.error).toBeTypeOf('string');
  });
});
