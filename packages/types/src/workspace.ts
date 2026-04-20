import { z } from 'zod';
import type { User } from './user';

export const WorkspaceRole = z.enum(['ADMIN', 'MEMBER']);
export type WorkspaceRole = z.infer<typeof WorkspaceRole>;

export interface Workspace {
  id: string;
  name: string;
  ownerId: string;
  createdAt: string;
}

export interface Member {
  workspaceId: string;
  userId: string;
  role: WorkspaceRole;
  user?: User;
}

export const CreateWorkspaceSchema = z.object({
  name: z.string().min(1).max(100),
});

export const InviteMemberSchema = z.object({
  email: z.string().email(),
  role: WorkspaceRole.default('MEMBER'),
});

export type CreateWorkspaceDto = z.infer<typeof CreateWorkspaceSchema>;
export type InviteMemberDto = z.infer<typeof InviteMemberSchema>;
