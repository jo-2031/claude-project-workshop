import type { Project, CreateProjectDto, UpdateProjectDto, ApiResponse } from '@teamflow/types';
import client from './client';

export const projectsApi = {
  list: (workspaceId: string) =>
    client.get<ApiResponse<Project[]>>(`/workspaces/${workspaceId}/projects`).then((r) => r.data),

  create: (workspaceId: string, dto: CreateProjectDto) =>
    client.post<ApiResponse<Project>>(`/workspaces/${workspaceId}/projects`, dto).then((r) => r.data),

  update: (workspaceId: string, projectId: string, dto: UpdateProjectDto) =>
    client.patch<ApiResponse<Project>>(`/workspaces/${workspaceId}/projects/${projectId}`, dto).then((r) => r.data),

  delete: (workspaceId: string, projectId: string) =>
    client.delete(`/workspaces/${workspaceId}/projects/${projectId}`),
};
