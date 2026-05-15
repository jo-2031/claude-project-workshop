import { Request, Response, NextFunction } from 'express';
import { projectService } from '../services/project';
import { AuthenticatedRequest } from '../middleware/authenticate';

const p = (v: string | string[]) => String(v);

export const projectController = {
  async list(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = (req as AuthenticatedRequest).userId;
      const data = await projectService.list(p(req.params.workspaceId), userId);
      res.json({ data, error: null });
    } catch (err) { next(err); }
  },

  async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = (req as AuthenticatedRequest).userId;
      const data = await projectService.create(p(req.params.workspaceId), userId, req.body);
      res.status(201).json({ data, error: null });
    } catch (err) { next(err); }
  },

  async update(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = await projectService.update(p(req.params.projectId), p(req.params.workspaceId), req.body);
      res.json({ data, error: null });
    } catch (err) { next(err); }
  },

  async delete(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = (req as AuthenticatedRequest).userId;
      await projectService.delete(p(req.params.projectId), p(req.params.workspaceId), userId);
      res.status(204).send();
    } catch (err) { next(err); }
  },
};
