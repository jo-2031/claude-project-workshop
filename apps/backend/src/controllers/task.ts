import { Request, Response } from 'express';
import { taskService } from '../services/task';
import { AuthenticatedRequest } from '../middleware/authenticate';

export const taskController = {
  async list(req: Request, res: Response): Promise<void> {
    const data = await taskService.list(req.params.projectId);
    res.json({ data, error: null });
  },

  async create(req: Request, res: Response): Promise<void> {
    try {
      const data = await taskService.create(req.params.projectId, req.body);
      res.status(201).json({ data, error: null });
    } catch (err) {
      res.status(400).json({ data: null, error: (err as Error).message });
    }
  },

  async update(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as AuthenticatedRequest).userId;
      const data = await taskService.update(req.params.taskId, userId, req.params.workspaceId, req.body);
      res.json({ data, error: null });
    } catch (err) {
      const status = (err as Error).message === 'Forbidden' ? 403 : 400;
      res.status(status).json({ data: null, error: (err as Error).message });
    }
  },

  async delete(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as AuthenticatedRequest).userId;
      await taskService.delete(req.params.taskId, userId, req.params.workspaceId);
      res.status(204).send();
    } catch (err) {
      res.status(400).json({ data: null, error: (err as Error).message });
    }
  },

  async addComment(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as AuthenticatedRequest).userId;
      const data = await taskService.addComment(req.params.taskId, userId, req.body);
      res.status(201).json({ data, error: null });
    } catch (err) {
      res.status(400).json({ data: null, error: (err as Error).message });
    }
  },

  async deleteComment(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as AuthenticatedRequest).userId;
      await taskService.deleteComment(req.params.commentId, userId);
      res.status(204).send();
    } catch (err) {
      const status = (err as Error).message === 'Forbidden' ? 403 : 400;
      res.status(status).json({ data: null, error: (err as Error).message });
    }
  },
};
