import type { Task, CreateTaskDto, UpdateTaskDto, Comment, CreateCommentDto, ApiResponse } from '@teamflow/types';
import client from './client';

export const tasksApi = {
  list: (projectId: string) =>
    client.get<ApiResponse<Task[]>>(`/projects/${projectId}/tasks`).then((r) => r.data),

  create: (projectId: string, dto: CreateTaskDto) =>
    client.post<ApiResponse<Task>>(`/projects/${projectId}/tasks`, dto).then((r) => r.data),

  update: (projectId: string, taskId: string, dto: UpdateTaskDto) =>
    client.patch<ApiResponse<Task>>(`/projects/${projectId}/tasks/${taskId}`, dto).then((r) => r.data),

  delete: (projectId: string, taskId: string) =>
    client.delete(`/projects/${projectId}/tasks/${taskId}`),

  addComment: (projectId: string, taskId: string, dto: CreateCommentDto) =>
    client.post<ApiResponse<Comment>>(`/projects/${projectId}/tasks/${taskId}/comments`, dto).then((r) => r.data),

  deleteComment: (projectId: string, taskId: string, commentId: string) =>
    client.delete(`/projects/${projectId}/tasks/${taskId}/comments/${commentId}`),
};
