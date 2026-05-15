import { Request, Response, NextFunction } from 'express';
import { workspaceService } from '../services/workspace';
import { AuthenticatedRequest } from '../middleware/authenticate';

const p = (v: string | string[]) => String(v);

export const workspaceController = {
  async list(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = (req as AuthenticatedRequest).userId;
      const data = await workspaceService.list(userId);
      res.json({ data, error: null });
    } catch (err) { next(err); }
  },

  async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = (req as AuthenticatedRequest).userId;
      const data = await workspaceService.create(userId, req.body);
      res.status(201).json({ data, error: null });
    } catch (err) { next(err); }
  },

  async getById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = (req as AuthenticatedRequest).userId;
      const data = await workspaceService.getById(p(req.params.workspaceId), userId);
      res.json({ data, error: null });
    } catch (err) { next(err); }
  },

  async delete(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = (req as AuthenticatedRequest).userId;
      await workspaceService.delete(p(req.params.workspaceId), userId);
      res.status(204).send();
    } catch (err) { next(err); }
  },

  async invite(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = (req as AuthenticatedRequest).userId;
      const data = await workspaceService.invite(p(req.params.workspaceId), userId, req.body);
      res.status(201).json({ data, error: null });
    } catch (err) { next(err); }
  },

  async removeMember(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = (req as AuthenticatedRequest).userId;
      await workspaceService.removeMember(p(req.params.workspaceId), userId, p(req.params.userId));
      res.status(204).send();
    } catch (err) { next(err); }
  },

  async listMembers(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = (req as AuthenticatedRequest).userId;
      const data = await workspaceService.listMembers(p(req.params.workspaceId), userId);
      res.json({ data, error: null });
    } catch (err) { next(err); }
  },
};
