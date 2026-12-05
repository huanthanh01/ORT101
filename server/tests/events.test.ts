import { afterAll, beforeEach, describe, expect, it } from 'vitest';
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

async function registerAndGetToken(email: string, name: string): Promise<{ token: string; userId: number }> {
  const res = await request(app).post('/api/auth/register').send({
    email,
    name,
    password: 'strongpassword123',
    role: 'organizer',
  });
  return { token: res.body.token as string, userId: res.body.user.id as number };
}

beforeEach(async () => {
  await prisma.event.deleteMany();
  await prisma.user.deleteMany();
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

  it('creates, reads, updates, and deletes an event as its owner', async () => {
    const owner = await registerAndGetToken('owner@campus.edu', 'Owner A');

    const createRes = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${owner.token}`)
      .send(validEvent);
    expect(createRes.status).toBe(201);
    expect(createRes.body.id).toBeTypeOf('number');
    expect(createRes.body.title).toBe(validEvent.title);
    expect(createRes.body.createdById).toBe(owner.userId);

    const eventId: number = createRes.body.id;

    const listRes = await request(app).get('/api/events');
    expect(listRes.status).toBe(200);
    expect(listRes.body).toHaveLength(1);

    const getRes = await request(app).get(`/api/events/${eventId}`);
    expect(getRes.status).toBe(200);
    expect(getRes.body.location).toBe('Room B204');

    const updateRes = await request(app)
      .put(`/api/events/${eventId}`)
      .set('Authorization', `Bearer ${owner.token}`)
      .send({ ...validEvent, title: 'Updated AI Workshop', capacity: 60 });
    expect(updateRes.status).toBe(200);
    expect(updateRes.body.title).toBe('Updated AI Workshop');
    expect(updateRes.body.capacity).toBe(60);

    const deleteRes = await request(app)
      .delete(`/api/events/${eventId}`)
      .set('Authorization', `Bearer ${owner.token}`);
    expect(deleteRes.status).toBe(204);

    const afterDeleteRes = await request(app).get(`/api/events/${eventId}`);
    expect(afterDeleteRes.status).toBe(404);
    expect(afterDeleteRes.body).toEqual({ error: 'Event not found' });
  });

  it('returns 400 with { error } for invalid payloads', async () => {
    const owner = await registerAndGetToken('owner@campus.edu', 'Owner A');

    const emptyTitleRes = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${owner.token}`)
      .send({ ...validEvent, title: '   ' });
    expect(emptyTitleRes.status).toBe(400);
    expect(emptyTitleRes.body).toEqual({ error: 'Title is required' });

    const invalidCapacityRes = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${owner.token}`)
      .send({ ...validEvent, capacity: 0 });
    expect(invalidCapacityRes.status).toBe(400);
    expect(invalidCapacityRes.body).toEqual({ error: 'Capacity must be at least 1' });
  });

  it('filters events by category and search keyword', async () => {
    const owner = await registerAndGetToken('owner@campus.edu', 'Owner A');

    await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${owner.token}`)
      .send(validEvent);
    await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${owner.token}`)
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

  it('rejects unauthenticated event creation with 401 (US-04)', async () => {
    const res = await request(app).post('/api/events').send(validEvent);
    expect(res.status).toBe(401);
    expect(res.body).toEqual({ error: 'Authentication required' });
  });

  it('returns 403 Forbidden when User B tries to edit or delete User A event (US-04)', async () => {
    const userA = await registerAndGetToken('usera@campus.edu', 'User A');
    const userB = await registerAndGetToken('userb@campus.edu', 'User B');

    const created = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${userA.token}`)
      .send(validEvent);
    expect(created.status).toBe(201);
    const eventId: number = created.body.id;

    const editRes = await request(app)
      .put(`/api/events/${eventId}`)
      .set('Authorization', `Bearer ${userB.token}`)
      .send({ ...validEvent, title: 'Tampered Title' });
    expect(editRes.status).toBe(403);
    expect(editRes.body).toEqual({ error: 'Forbidden' });

    const deleteRes = await request(app)
      .delete(`/api/events/${eventId}`)
      .set('Authorization', `Bearer ${userB.token}`);
    expect(deleteRes.status).toBe(403);
    expect(deleteRes.body).toEqual({ error: 'Forbidden' });

    // Verify Event 1 remains unchanged in the database
    const verifyRes = await request(app).get(`/api/events/${eventId}`);
    expect(verifyRes.status).toBe(200);
    expect(verifyRes.body.title).toBe(validEvent.title);
  });
});
