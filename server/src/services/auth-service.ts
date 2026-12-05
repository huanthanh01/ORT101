import bcrypt from 'bcryptjs';
import type { User } from '@prisma/client';
import { signAuthToken } from '../lib/auth';
import { prisma } from '../lib/prisma';

const BCRYPT_ROUNDS = 10;

export interface PublicUser {
  id: number;
  email: string;
  name: string;
  role: string;
  createdAt: Date;
}

export interface AuthResult {
  token: string;
  user: PublicUser;
}

export interface RegisterInput {
  email: string;
  name: string;
  password: string;
  role: 'student' | 'organizer';
}

export interface LoginInput {
  email: string;
  password: string;
}

export class AuthError extends Error {
  readonly statusCode: number;

  constructor(statusCode: number, message: string) {
    super(message);
    this.statusCode = statusCode;
  }
}

function toPublicUser(user: User): PublicUser {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    createdAt: user.createdAt,
  };
}

export async function registerUser(input: RegisterInput): Promise<AuthResult> {
  const normalizedEmail = input.email.trim().toLowerCase();

  const existing = await prisma.user.findUnique({ where: { email: normalizedEmail } });
  if (existing) {
    throw new AuthError(409, 'Email already in use');
  }

  const passwordHash = await bcrypt.hash(input.password, BCRYPT_ROUNDS);
  const created = await prisma.user.create({
    data: {
      email: normalizedEmail,
      name: input.name.trim(),
      passwordHash,
      role: input.role,
    },
  });

  const token = signAuthToken({
    userId: created.id,
    email: created.email,
    role: created.role,
  });

  return { token, user: toPublicUser(created) };
}

export async function loginUser(input: LoginInput): Promise<AuthResult> {
  const normalizedEmail = input.email.trim().toLowerCase();

  const user = await prisma.user.findUnique({ where: { email: normalizedEmail } });
  if (!user) {
    throw new AuthError(401, 'Invalid email or password');
  }

  const validPassword = await bcrypt.compare(input.password, user.passwordHash);
  if (!validPassword) {
    throw new AuthError(401, 'Invalid email or password');
  }

  const token = signAuthToken({
    userId: user.id,
    email: user.email,
    role: user.role,
  });

  return { token, user: toPublicUser(user) };
}

export async function getUserById(id: number): Promise<PublicUser | null> {
  const user = await prisma.user.findUnique({ where: { id } });
  return user ? toPublicUser(user) : null;
}
