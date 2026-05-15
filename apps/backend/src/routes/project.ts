import { Router, type IRouter } from 'express';
import { projectController } from '../controllers/project';
import { authenticate } from '../middleware/authenticate';
import { requireRole } from '../middleware/requireRole';
import { validateBody } from '../middleware/validateBody';
import { CreateProjectSchema, UpdateProjectSchema } from '@teamflow/types';

export const projectRouter: IRouter = Router({ mergeParams: true });

projectRouter.use(authenticate);

projectRouter.get('/', projectController.list);
projectRouter.post('/', requireRole('ADMIN'), validateBody(CreateProjectSchema), projectController.create);
projectRouter.patch('/:projectId', requireRole('ADMIN'), validateBody(UpdateProjectSchema), projectController.update);
projectRouter.delete('/:projectId', requireRole('ADMIN'), projectController.delete);
