import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app';
import { prisma } from '../src/lib/prisma';

const app = createApp();

const validRegistration = {
  email: 'alice@campus.edu',
  name: 'Alice Nguyen',
  password: 'strongpassword123',
  role: 'organizer' as const,
};

beforeEach(async () => {
  await prisma.user.deleteMany();
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe('Auth API (US-03)', () => {
  it('registers a new user, hashes password with bcrypt, and returns an authenticated session', async () => {
    const res = await request(app).post('/api/auth/register').send(validRegistration);

    expect(res.status).toBe(201);
    expect(res.body.token).toBeTypeOf('string');
    expect(res.body.user).toMatchObject({
      email: 'alice@campus.edu',
      name: 'Alice Nguyen',
      role: 'organizer',
    });
    expect(res.body.user.passwordHash).toBeUndefined();

    // Verify password is stored as a salted bcrypt hash, never plaintext
    const stored = await prisma.user.findUnique({ where: { email: 'alice@campus.edu' } });
    expect(stored).not.toBeNull();
    expect(stored?.passwordHash).not.toBe(validRegistration.password);
    expect(stored?.passwordHash).toMatch(/^\$2[aby]\$/);

    // Verify session token works on /api/auth/me
    const meRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${res.body.token}`);
    expect(meRes.status).toBe(200);
    expect(meRes.body.user.email).toBe('alice@campus.edu');
  });

  it('returns 409 when registering with an email already in use', async () => {
    await request(app).post('/api/auth/register').send(validRegistration);

    const dupRes = await request(app)
      .post('/api/auth/register')
      .send({ ...validRegistration, email: 'ALICE@CAMPUS.EDU', name: 'Duplicate Alice' });

    expect(dupRes.status).toBe(409);
    expect(dupRes.body).toEqual({ error: 'Email already in use' });
  });

  it('returns 400 when password is shorter than 8 characters', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ ...validRegistration, password: 'short' });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: 'Password must be at least 8 characters' });
  });

  it('logs in with valid credentials and rejects wrong password with 401', async () => {
    await request(app).post('/api/auth/register').send(validRegistration);

    const okRes = await request(app).post('/api/auth/login').send({
      email: 'alice@campus.edu',
      password: validRegistration.password,
    });
    expect(okRes.status).toBe(200);
    expect(okRes.body.token).toBeTypeOf('string');
    expect(okRes.body.user.email).toBe('alice@campus.edu');

    const badRes = await request(app).post('/api/auth/login').send({
      email: 'alice@campus.edu',
      password: 'wrongpassword',
    });
    expect(badRes.status).toBe(401);
    expect(badRes.body).toEqual({ error: 'Invalid email or password' });
  });

  it('returns 401 for /api/auth/me without a valid token', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
    expect(res.body).toEqual({ error: 'Authentication required' });
  });
});
