import type { CreateWorkspaceDto, InviteMemberDto } from '@teamflow/types';
import { workspaceRepository } from '../repositories/workspace';
import { memberRepository } from '../repositories/member';
import { userRepository } from '../repositories/user';

export const workspaceService = {
  async list(userId: string) {
    return workspaceRepository.findAllForUser(userId);
  },

  async create(userId: string, dto: CreateWorkspaceDto) {
    const workspace = await workspaceRepository.create(dto.name, userId);
    await memberRepository.create(workspace.id, userId, 'ADMIN');
    return workspace;
  },

  async getById(workspaceId: string, userId: string) {
    const member = await memberRepository.findOne(workspaceId, userId);
    if (!member) throw new Error('Not found');
    return workspaceRepository.findById(workspaceId);
  },

  async delete(workspaceId: string, userId: string) {
    const workspace = await workspaceRepository.findById(workspaceId);
    if (!workspace) throw new Error('Not found');
    if (workspace.ownerId !== userId) throw new Error('Only the owner can delete a workspace');
    return workspaceRepository.delete(workspaceId);
  },

  async invite(workspaceId: string, callerId: string, dto: InviteMemberDto) {
    const caller = await memberRepository.findOne(workspaceId, callerId);
    if (!caller || caller.role !== 'ADMIN') throw new Error('Admin access required');
    const user = await userRepository.findByEmail(dto.email);
    if (!user) throw new Error('User not found');
    const existing = await memberRepository.findOne(workspaceId, user.id);
    if (existing) throw new Error('User already a member');
    return memberRepository.create(workspaceId, user.id, dto.role);
  },

  async removeMember(workspaceId: string, callerId: string, targetUserId: string) {
    const caller = await memberRepository.findOne(workspaceId, callerId);
    if (!caller || caller.role !== 'ADMIN') throw new Error('Admin access required');
    const member = await memberRepository.findOne(workspaceId, targetUserId);
    if (!member) throw new Error('Member not found');
    return memberRepository.delete(workspaceId, targetUserId);
  },

  async listMembers(workspaceId: string, userId: string) {
    const member = await memberRepository.findOne(workspaceId, userId);
    if (!member) throw new Error('Forbidden');
    return memberRepository.findAllInWorkspace(workspaceId);
  },
};
