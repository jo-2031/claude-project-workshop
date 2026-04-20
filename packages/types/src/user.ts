import { z } from 'zod';

export const GlobalRole = z.enum(['USER', 'ADMIN']);
export type GlobalRole = z.infer<typeof GlobalRole>;

export interface User {
  id: string;
  email: string;
  name: string;
  globalRole: GlobalRole;
  createdAt: string;
}

export const UpdateUserSchema = z.object({
  name: z.string().min(1).max(100).optional(),
});

export type UpdateUserDto = z.infer<typeof UpdateUserSchema>;
