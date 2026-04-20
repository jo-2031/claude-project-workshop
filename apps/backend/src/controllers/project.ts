import { Request, Response } from 'express';
import { projectService } from '../services/project';
import { AuthenticatedRequest } from '../middleware/authenticate';

export const projectController = {
  async list(req: Request, res: Response): Promise<void> {
    const data = await projectService.list(req.params.workspaceId);
    res.json({ data, error: null });
  },

  async create(req: Request, res: Response): Promise<void> {
    try {
      const data = await projectService.create(req.params.workspaceId, req.body);
      res.status(201).json({ data, error: null });
    } catch (err) {
      res.status(400).json({ data: null, error: (err as Error).message });
    }
  },

  async update(req: Request, res: Response): Promise<void> {
    try {
      const data = await projectService.update(req.params.projectId, req.params.workspaceId, req.body);
      res.json({ data, error: null });
    } catch (err) {
      res.status(400).json({ data: null, error: (err as Error).message });
    }
  },

  async delete(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as AuthenticatedRequest).userId;
      await projectService.delete(req.params.projectId, req.params.workspaceId, userId);
      res.status(204).send();
    } catch (err) {
      res.status(400).json({ data: null, error: (err as Error).message });
    }
  },
};
