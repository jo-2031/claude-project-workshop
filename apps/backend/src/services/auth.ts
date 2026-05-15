import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import type { RegisterDto, LoginDto } from '@teamflow/types';
import { userRepository } from '../repositories/user';

const BCRYPT_ROUNDS = 12;

export const authService = {
  async register(dto: RegisterDto) {
    const existing = await userRepository.findByEmail(dto.email);
    if (existing) throw new Error('Email already in use');

    const passwordHash = await bcrypt.hash(dto.password, BCRYPT_ROUNDS);
    const user = await userRepository.create({ email: dto.email, name: dto.name, passwordHash });
    const token = signToken(user.id);
    return { user: sanitize(user), token };
  },

  async login(dto: LoginDto) {
    const user = await userRepository.findByEmail(dto.email);
    if (!user) throw new Error('Invalid credentials');

    const valid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!valid) throw new Error('Invalid credentials');

    const token = signToken(user.id);
    return { user: sanitize(user), token };
  },

  async me(userId: string) {
    const user = await userRepository.findById(userId);
    if (!user) throw new Error('User not found');
    return sanitize(user);
  },
};

function signToken(userId: string) {
  return jwt.sign({ sub: userId }, process.env.JWT_SECRET!, {
    expiresIn: (process.env.JWT_EXPIRES_IN ?? '24h') as any,
  });
}

function sanitize(user: { id: string; email: string; name: string; globalRole: string; createdAt: Date; passwordHash: string }) {
  const { passwordHash: _, ...safe } = user;
  return { ...safe, createdAt: safe.createdAt.toISOString() };
}
