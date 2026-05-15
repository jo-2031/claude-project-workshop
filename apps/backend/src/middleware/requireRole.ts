import { Request, Response, NextFunction } from 'express';
import { AuthenticatedRequest } from './authenticate';
import { memberRepository } from '../repositories/member';

export function requireRole(role: 'ADMIN' | 'MEMBER') {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const workspaceId = String(req.params.workspaceId);
    const userId = (req as AuthenticatedRequest).userId;

    if (!workspaceId) {
      res.status(400).json({ data: null, error: 'workspaceId is required' });
      return;
    }

    const member = await memberRepository.findOne(workspaceId, userId);
    if (!member) {
      res.status(403).json({ data: null, error: 'Not a workspace member' });
      return;
    }
    if (role === 'ADMIN' && member.role !== 'ADMIN') {
      res.status(403).json({ data: null, error: 'Admin access required' });
      return;
    }
    next();
  };
}
