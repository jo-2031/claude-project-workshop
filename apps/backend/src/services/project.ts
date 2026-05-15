import type { CreateProjectDto, UpdateProjectDto } from '@teamflow/types';
import { projectRepository } from '../repositories/project';
import { memberRepository } from '../repositories/member';

export const projectService = {
  async list(workspaceId: string, userId: string) {
    const member = await memberRepository.findOne(workspaceId, userId);
    if (!member) throw new Error('Forbidden');
    return projectRepository.findAllInWorkspace(workspaceId);
  },

  async create(workspaceId: string, userId: string, dto: CreateProjectDto) {
    const member = await memberRepository.findOne(workspaceId, userId);
    if (!member || member.role !== 'ADMIN') throw new Error('Admin access required');
    return projectRepository.create(workspaceId, dto);
  },

  async update(projectId: string, workspaceId: string, dto: UpdateProjectDto) {
    const project = await projectRepository.findById(projectId);
    if (!project || project.workspaceId !== workspaceId) throw new Error('Not found');
    return projectRepository.update(projectId, dto);
  },

  async delete(projectId: string, workspaceId: string, userId: string) {
    const project = await projectRepository.findById(projectId);
    if (!project || project.workspaceId !== workspaceId) throw new Error('Not found');
    const member = await memberRepository.findOne(workspaceId, userId);
    if (member?.role !== 'ADMIN') throw new Error('Admin access required');
    return projectRepository.delete(projectId);
  },
};
