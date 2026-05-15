import { prisma } from '../lib/prisma';

export const workspaceRepository = {
  findById: (id: string) =>
    prisma.workspace.findUnique({ where: { id } }),

  findAllForUser: (userId: string) =>
    prisma.workspace.findMany({
      where: { members: { some: { userId } } },
      select: { id: true, name: true, ownerId: true, createdAt: true },
      take: 100,
    }),

  create: (name: string, ownerId: string) =>
    prisma.workspace.create({ data: { name, ownerId } }),

  delete: (id: string) =>
    prisma.workspace.delete({ where: { id } }),
};
