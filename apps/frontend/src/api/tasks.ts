import type { Task, CreateTaskDto, UpdateTaskDto, Comment, CreateCommentDto, ApiResponse } from '@teamflow/types';
import client from './client';

const base = (workspaceId: string, projectId: string) =>
  `/workspaces/${workspaceId}/projects/${projectId}/tasks`;

export const tasksApi = {
  list: (workspaceId: string, projectId: string) =>
    client.get<ApiResponse<Task[]>>(base(workspaceId, projectId)).then((r) => r.data),

  create: (workspaceId: string, projectId: string, dto: CreateTaskDto) =>
    client.post<ApiResponse<Task>>(base(workspaceId, projectId), dto).then((r) => r.data),

  update: (workspaceId: string, projectId: string, taskId: string, dto: UpdateTaskDto) =>
    client.patch<ApiResponse<Task>>(`${base(workspaceId, projectId)}/${taskId}`, dto).then((r) => r.data),

  delete: (workspaceId: string, projectId: string, taskId: string) =>
    client.delete(`${base(workspaceId, projectId)}/${taskId}`),

  addComment: (workspaceId: string, projectId: string, taskId: string, dto: CreateCommentDto) =>
    client.post<ApiResponse<Comment>>(`${base(workspaceId, projectId)}/${taskId}/comments`, dto).then((r) => r.data),

  deleteComment: (workspaceId: string, projectId: string, taskId: string, commentId: string) =>
    client.delete(`${base(workspaceId, projectId)}/${taskId}/comments/${commentId}`),
};
