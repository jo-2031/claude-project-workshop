import type { Workspace, CreateWorkspaceDto, Member, InviteMemberDto, ApiResponse } from '@teamflow/types';
import client from './client';

export const workspacesApi = {
  list: () =>
    client.get<ApiResponse<Workspace[]>>('/workspaces').then((r) => r.data),

  create: (dto: CreateWorkspaceDto) =>
    client.post<ApiResponse<Workspace>>('/workspaces', dto).then((r) => r.data),

  getById: (id: string) =>
    client.get<ApiResponse<Workspace>>(`/workspaces/${id}`).then((r) => r.data),

  delete: (id: string) =>
    client.delete(`/workspaces/${id}`),

  listMembers: (id: string) =>
    client.get<ApiResponse<Member[]>>(`/workspaces/${id}/members`).then((r) => r.data),

  invite: (id: string, dto: InviteMemberDto) =>
    client.post<ApiResponse<Member>>(`/workspaces/${id}/members`, dto).then((r) => r.data),

  removeMember: (workspaceId: string, userId: string) =>
    client.delete(`/workspaces/${workspaceId}/members/${userId}`),
};
