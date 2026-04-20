import { Request, Response } from 'express';
import { authService } from '../services/auth';
import { AuthenticatedRequest } from '../middleware/authenticate';

export const authController = {
  async register(req: Request, res: Response): Promise<void> {
    try {
      const result = await authService.register(req.body);
      res.cookie('token', result.token, { httpOnly: true, sameSite: 'lax' });
      res.status(201).json({ data: result, error: null });
    } catch (err) {
      res.status(400).json({ data: null, error: (err as Error).message });
    }
  },

  async login(req: Request, res: Response): Promise<void> {
    try {
      const result = await authService.login(req.body);
      res.cookie('token', result.token, { httpOnly: true, sameSite: 'lax' });
      res.json({ data: result, error: null });
    } catch (err) {
      res.status(401).json({ data: null, error: (err as Error).message });
    }
  },

  async me(req: Request, res: Response): Promise<void> {
    try {
      const user = await authService.me((req as AuthenticatedRequest).userId);
      res.json({ data: user, error: null });
    } catch (err) {
      res.status(404).json({ data: null, error: (err as Error).message });
    }
  },

  logout(_req: Request, res: Response): void {
    res.clearCookie('token');
    res.json({ data: null, error: null });
  },
};
