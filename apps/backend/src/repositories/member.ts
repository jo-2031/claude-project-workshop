import { prisma } from '../lib/prisma';

export const memberRepository = {
  findOne: (workspaceId: string, userId: string) =>
    prisma.member.findUnique({
      where: { workspaceId_userId: { workspaceId, userId } },
    }),

  findAllInWorkspace: (workspaceId: string) =>
    prisma.member.findMany({
      where: { workspaceId },
      select: {
        role: true,
        user: { select: { id: true, name: true, email: true } },
      },
      take: 200,
    }),

  create: (workspaceId: string, userId: string, role = 'MEMBER') =>
    prisma.member.create({ data: { workspaceId, userId, role } }),

  delete: (workspaceId: string, userId: string) =>
    prisma.member.delete({
      where: { workspaceId_userId: { workspaceId, userId } },
    }),
};
