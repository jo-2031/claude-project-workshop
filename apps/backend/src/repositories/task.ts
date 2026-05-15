import { prisma } from '../lib/prisma';
import type { CreateTaskDto, UpdateTaskDto } from '@teamflow/types';

const userSelect = { id: true, name: true, email: true };

const taskInclude = {
  assignee: { select: userSelect },
  taskLabels: { include: { label: true } },
  comments: {
    include: { author: { select: userSelect } },
    orderBy: { createdAt: 'asc' as const },
  },
};

export const taskRepository = {
  findById: (id: string) =>
    prisma.task.findUnique({ where: { id }, include: taskInclude }),

  findAllInProject: (projectId: string) =>
    prisma.task.findMany({ where: { projectId }, include: taskInclude, take: 100 }),

  create: (projectId: string, data: CreateTaskDto) => {
    const { labelIds, ...rest } = data;
    return prisma.task.create({
      data: {
        ...rest,
        projectId,
        taskLabels: labelIds?.length
          ? { create: labelIds.map((labelId) => ({ labelId })) }
          : undefined,
      },
      include: taskInclude,
    });
  },

  update: (id: string, data: UpdateTaskDto) => {
    const { labelIds, ...rest } = data;
    return prisma.task.update({
      where: { id },
      data: {
        ...rest,
        ...(labelIds !== undefined && {
          taskLabels: {
            deleteMany: {},
            create: labelIds.map((labelId) => ({ labelId })),
          },
        }),
      },
      include: taskInclude,
    });
  },

  delete: (id: string) => prisma.task.delete({ where: { id } }),
};

export const commentRepository = {
  create: (taskId: string, authorId: string, body: string) =>
    prisma.comment.create({
      data: { taskId, authorId, body },
      include: { author: true },
    }),

  delete: (id: string) => prisma.comment.delete({ where: { id } }),

  findById: (id: string) => prisma.comment.findUnique({ where: { id } }),
};
