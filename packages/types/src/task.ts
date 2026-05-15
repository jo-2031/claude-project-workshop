import { z } from 'zod';
import type { User } from './user';

export const TaskStatus = z.enum(['TODO', 'IN_PROGRESS', 'DONE']);
export const TaskPriority = z.enum(['LOW', 'MEDIUM', 'HIGH']);

export type TaskStatus = z.infer<typeof TaskStatus>;
export type TaskPriority = z.infer<typeof TaskPriority>;

export interface Task {
  id: string;
  title: string;
  description: string | null;
  projectId: string;
  assigneeId: string | null;
  assignee?: User | null;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string | null;
  createdAt: string;
  labels?: Label[];
  comments?: Comment[];
}

export interface Label {
  id: string;
  name: string;
  color: string;
  workspaceId: string;
}

export interface Comment {
  id: string;
  body: string;
  taskId: string;
  authorId: string;
  author?: User;
  createdAt: string;
}

export const CreateTaskSchema = z.object({
  title: z.string().min(1).max(500),
  description: z.string().max(5000).optional(),
  assigneeId: z.string().nullable().optional(),
  status: TaskStatus.default('TODO'),
  priority: TaskPriority.default('MEDIUM'),
  dueDate: z.string().nullable().optional(),
  labelIds: z.array(z.string()).optional(),
});

export const UpdateTaskSchema = CreateTaskSchema.partial();

export const CreateCommentSchema = z.object({
  body: z.string().min(1).max(5000),
});

export type CreateTaskDto = z.infer<typeof CreateTaskSchema>;
export type UpdateTaskDto = z.infer<typeof UpdateTaskSchema>;
export type CreateCommentDto = z.infer<typeof CreateCommentSchema>;
