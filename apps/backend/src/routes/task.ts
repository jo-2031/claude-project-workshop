import { Router, type IRouter } from 'express';
import { taskController } from '../controllers/task';
import { authenticate } from '../middleware/authenticate';
import { validateBody } from '../middleware/validateBody';
import { CreateTaskSchema, UpdateTaskSchema, CreateCommentSchema } from '@teamflow/types';

export const taskRouter: IRouter = Router({ mergeParams: true });

taskRouter.use(authenticate);

taskRouter.get('/', taskController.list);
taskRouter.post('/', validateBody(CreateTaskSchema), taskController.create);
taskRouter.patch('/:taskId', validateBody(UpdateTaskSchema), taskController.update);
taskRouter.delete('/:taskId', taskController.delete);

taskRouter.post('/:taskId/comments', validateBody(CreateCommentSchema), taskController.addComment);
taskRouter.delete('/:taskId/comments/:commentId', taskController.deleteComment);
