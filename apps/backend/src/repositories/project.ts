import { prisma } from '../lib/prisma';
import type { CreateProjectDto, UpdateProjectDto } from '@teamflow/types';

export const projectRepository = {
  findById: (id: string) =>
    prisma.project.findUnique({ where: { id } }),

  findAllInWorkspace: (workspaceId: string) =>
    prisma.project.findMany({ where: { workspaceId }, take: 100 }),

  create: (workspaceId: string, data: CreateProjectDto) =>
    prisma.project.create({ data: { ...data, workspaceId } }),

  update: (id: string, data: UpdateProjectDto) =>
    prisma.project.update({ where: { id }, data }),

  delete: (id: string) =>
    prisma.project.delete({ where: { id } }),
};
