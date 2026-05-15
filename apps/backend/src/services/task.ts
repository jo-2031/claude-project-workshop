import type { CreateTaskDto, UpdateTaskDto, CreateCommentDto } from '@teamflow/types';
import { taskRepository, commentRepository } from '../repositories/task';
import { memberRepository } from '../repositories/member';
import { projectRepository } from '../repositories/project';

export const taskService = {
  async list(projectId: string, userId: string, workspaceId: string) {
    const member = await memberRepository.findOne(workspaceId, userId);
    if (!member) throw new Error('Forbidden');
    return taskRepository.findAllInProject(projectId);
  },

  async create(projectId: string, userId: string, workspaceId: string, dto: CreateTaskDto) {
    const member = await memberRepository.findOne(workspaceId, userId);
    if (!member) throw new Error('Forbidden');
    const project = await projectRepository.findById(projectId);
    if (!project || project.workspaceId !== workspaceId) throw new Error('Project not found');
    return taskRepository.create(projectId, dto);
  },

  async update(taskId: string, userId: string, workspaceId: string, dto: UpdateTaskDto) {
    const task = await taskRepository.findById(taskId);
    if (!task) throw new Error('Task not found');

    const member = await memberRepository.findOne(workspaceId, userId);
    const isAdmin = member?.role === 'ADMIN';
    const isOwner = task.assigneeId === userId;

    if (!isAdmin && !isOwner) throw new Error('Forbidden');
    return taskRepository.update(taskId, dto);
  },

  async delete(taskId: string, userId: string, workspaceId: string) {
    const task = await taskRepository.findById(taskId);
    if (!task) throw new Error('Task not found');

    const member = await memberRepository.findOne(workspaceId, userId);
    if (member?.role !== 'ADMIN') throw new Error('Admin access required');
    return taskRepository.delete(taskId);
  },

  async addComment(taskId: string, userId: string, dto: CreateCommentDto) {
    const task = await taskRepository.findById(taskId);
    if (!task) throw new Error('Task not found');
    return commentRepository.create(taskId, userId, dto.body);
  },

  async deleteComment(commentId: string, userId: string) {
    const comment = await commentRepository.findById(commentId);
    if (!comment) throw new Error('Comment not found');
    if (comment.authorId !== userId) throw new Error('Forbidden');
    return commentRepository.delete(commentId);
  },
};
