import { prisma } from '../lib/prisma';

export const userRepository = {
  findById: (id: string) =>
    prisma.user.findUnique({ where: { id } }),

  findByEmail: (email: string) =>
    prisma.user.findUnique({ where: { email } }),

  create: (data: { email: string; name: string; passwordHash: string }) =>
    prisma.user.create({ data }),
};
