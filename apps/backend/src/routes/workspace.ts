import { Router, type IRouter } from 'express';
import { workspaceController } from '../controllers/workspace';
import { authenticate } from '../middleware/authenticate';
import { requireRole } from '../middleware/requireRole';
import { validateBody } from '../middleware/validateBody';
import { CreateWorkspaceSchema, InviteMemberSchema } from '@teamflow/types';

export const workspaceRouter: IRouter = Router();

workspaceRouter.use(authenticate);

workspaceRouter.get('/', workspaceController.list);
workspaceRouter.post('/', validateBody(CreateWorkspaceSchema), workspaceController.create);
workspaceRouter.get('/:workspaceId', workspaceController.getById);
workspaceRouter.delete('/:workspaceId', requireRole('ADMIN'), workspaceController.delete);

workspaceRouter.get('/:workspaceId/members', workspaceController.listMembers);
workspaceRouter.post('/:workspaceId/members', requireRole('ADMIN'), validateBody(InviteMemberSchema), workspaceController.invite);
workspaceRouter.delete('/:workspaceId/members/:userId', requireRole('ADMIN'), workspaceController.removeMember);
