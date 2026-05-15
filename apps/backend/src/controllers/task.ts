import { Request, Response, NextFunction } from 'express';
import { taskService } from '../services/task';
import { AuthenticatedRequest } from '../middleware/authenticate';

const p = (v: string | string[]) => String(v);

export const taskController = {
  async list(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = (req as AuthenticatedRequest).userId;
      const data = await taskService.list(p(req.params.projectId), userId, p(req.params.workspaceId));
      res.json({ data, error: null });
    } catch (err) { next(err); }
  },

  async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = (req as AuthenticatedRequest).userId;
      const data = await taskService.create(p(req.params.projectId), userId, p(req.params.workspaceId), req.body);
      res.status(201).json({ data, error: null });
    } catch (err) { next(err); }
  },

  async update(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = (req as AuthenticatedRequest).userId;
      const data = await taskService.update(p(req.params.taskId), userId, p(req.params.workspaceId), req.body);
      res.json({ data, error: null });
    } catch (err) { next(err); }
  },

  async delete(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = (req as AuthenticatedRequest).userId;
      await taskService.delete(p(req.params.taskId), userId, p(req.params.workspaceId));
      res.status(204).send();
    } catch (err) { next(err); }
  },

  async addComment(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = (req as AuthenticatedRequest).userId;
      const data = await taskService.addComment(p(req.params.taskId), userId, req.body);
      res.status(201).json({ data, error: null });
    } catch (err) { next(err); }
  },

  async deleteComment(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = (req as AuthenticatedRequest).userId;
      await taskService.deleteComment(p(req.params.commentId), userId);
      res.status(204).send();
    } catch (err) { next(err); }
  },
};
