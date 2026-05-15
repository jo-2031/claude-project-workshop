import { Router, type IRouter } from 'express';
import { authController } from '../controllers/auth';
import { authenticate } from '../middleware/authenticate';
import { validateBody } from '../middleware/validateBody';
import { RegisterSchema, LoginSchema } from '@teamflow/types';

export const authRouter: IRouter = Router();

authRouter.post('/register', validateBody(RegisterSchema), authController.register);
authRouter.post('/login', validateBody(LoginSchema), authController.login);
authRouter.post('/logout', authController.logout);
authRouter.get('/me', authenticate, authController.me);
