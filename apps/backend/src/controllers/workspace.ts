import { Request, Response } from 'express';
import { workspaceService } from '../services/workspace';
import { AuthenticatedRequest } from '../middleware/authenticate';

export const workspaceController = {
  async list(req: Request, res: Response): Promise<void> {
    const userId = (req as AuthenticatedRequest).userId;
    const data = await workspaceService.list(userId);
    res.json({ data, error: null });
  },

  async create(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as AuthenticatedRequest).userId;
      const data = await workspaceService.create(userId, req.body);
      res.status(201).json({ data, error: null });
    } catch (err) {
      res.status(400).json({ data: null, error: (err as Error).message });
    }
  },

  async getById(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as AuthenticatedRequest).userId;
      const data = await workspaceService.getById(req.params.workspaceId, userId);
      res.json({ data, error: null });
    } catch {
      res.status(404).json({ data: null, error: 'Not found' });
    }
  },

  async delete(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as AuthenticatedRequest).userId;
      await workspaceService.delete(req.params.workspaceId, userId);
      res.status(204).send();
    } catch (err) {
      res.status(400).json({ data: null, error: (err as Error).message });
    }
  },

  async invite(req: Request, res: Response): Promise<void> {
    try {
      const data = await workspaceService.invite(req.params.workspaceId, req.body);
      res.status(201).json({ data, error: null });
    } catch (err) {
      res.status(400).json({ data: null, error: (err as Error).message });
    }
  },

  async removeMember(req: Request, res: Response): Promise<void> {
    try {
      await workspaceService.removeMember(req.params.workspaceId, req.params.userId);
      res.status(204).send();
    } catch (err) {
      res.status(400).json({ data: null, error: (err as Error).message });
    }
  },

  async listMembers(req: Request, res: Response): Promise<void> {
    const data = await workspaceService.listMembers(req.params.workspaceId);
    res.json({ data, error: null });
  },
};
