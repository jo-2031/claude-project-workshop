import { OpenAPIRegistry, OpenApiGeneratorV3, extendZodWithOpenApi } from '@asteasolutions/zod-to-openapi';
import { z } from 'zod';
import {
  RegisterSchema,
  LoginSchema,
  CreateWorkspaceSchema,
  InviteMemberSchema,
  CreateProjectSchema,
  UpdateProjectSchema,
  CreateTaskSchema,
  UpdateTaskSchema,
  CreateCommentSchema,
} from '@teamflow/types';

extendZodWithOpenApi(z);

const registry = new OpenAPIRegistry();

// ── Security scheme ───────────────────────────────────────────────────────────
registry.registerComponent('securitySchemes', 'cookieAuth', {
  type: 'apiKey',
  in: 'cookie',
  name: 'token',
});

const bearerAuth = registry.registerComponent('securitySchemes', 'bearerAuth', {
  type: 'http',
  scheme: 'bearer',
  bearerFormat: 'JWT',
});

const security = [{ [bearerAuth.name]: [] }];

// ── Reusable schemas ──────────────────────────────────────────────────────────
const UserSchema = registry.register(
  'User',
  z.object({
    id: z.string(),
    email: z.string().email(),
    name: z.string(),
    globalRole: z.enum(['USER', 'ADMIN']),
    createdAt: z.string(),
  }),
);

const WorkspaceSchema = registry.register(
  'Workspace',
  z.object({
    id: z.string(),
    name: z.string(),
    ownerId: z.string(),
    createdAt: z.string(),
  }),
);

const MemberSchema = registry.register(
  'Member',
  z.object({
    workspaceId: z.string(),
    userId: z.string(),
    role: z.enum(['ADMIN', 'MEMBER']),
    user: UserSchema.optional(),
  }),
);

const ProjectSchema = registry.register(
  'Project',
  z.object({
    id: z.string(),
    name: z.string(),
    description: z.string().nullable(),
    workspaceId: z.string(),
    status: z.enum(['ACTIVE', 'ARCHIVED']),
    createdAt: z.string(),
  }),
);

const TaskSchema = registry.register(
  'Task',
  z.object({
    id: z.string(),
    title: z.string(),
    description: z.string().nullable(),
    projectId: z.string(),
    assigneeId: z.string().nullable(),
    status: z.enum(['TODO', 'IN_PROGRESS', 'DONE']),
    priority: z.enum(['LOW', 'MEDIUM', 'HIGH']),
    dueDate: z.string().nullable(),
    createdAt: z.string(),
  }),
);

const CommentSchema = registry.register(
  'Comment',
  z.object({
    id: z.string(),
    body: z.string(),
    taskId: z.string(),
    authorId: z.string(),
    createdAt: z.string(),
  }),
);

const ErrorSchema = z.object({ data: z.null(), error: z.string() });

function success<T extends z.ZodTypeAny>(schema: T) {
  return z.object({ data: schema, error: z.null() });
}

// ── Auth routes ───────────────────────────────────────────────────────────────
registry.registerPath({
  method: 'post',
  path: '/api/auth/register',
  tags: ['Auth'],
  summary: 'Register a new user',
  request: { body: { content: { 'application/json': { schema: RegisterSchema } } } },
  responses: {
    201: { description: 'Registered', content: { 'application/json': { schema: success(z.object({ user: UserSchema, token: z.string() })) } } },
    400: { description: 'Validation error', content: { 'application/json': { schema: ErrorSchema } } },
    409: { description: 'Email already in use', content: { 'application/json': { schema: ErrorSchema } } },
  },
});

registry.registerPath({
  method: 'post',
  path: '/api/auth/login',
  tags: ['Auth'],
  summary: 'Login',
  request: { body: { content: { 'application/json': { schema: LoginSchema } } } },
  responses: {
    200: { description: 'Logged in', content: { 'application/json': { schema: success(z.object({ user: UserSchema, token: z.string() })) } } },
    400: { description: 'Invalid credentials', content: { 'application/json': { schema: ErrorSchema } } },
  },
});

registry.registerPath({
  method: 'post',
  path: '/api/auth/logout',
  tags: ['Auth'],
  summary: 'Logout',
  responses: {
    200: { description: 'Logged out', content: { 'application/json': { schema: success(z.object({ message: z.string() })) } } },
  },
});

registry.registerPath({
  method: 'get',
  path: '/api/auth/me',
  tags: ['Auth'],
  summary: 'Get current user',
  security,
  responses: {
    200: { description: 'Current user', content: { 'application/json': { schema: success(UserSchema) } } },
    401: { description: 'Unauthorized', content: { 'application/json': { schema: ErrorSchema } } },
  },
});

// ── Workspace routes ──────────────────────────────────────────────────────────
registry.registerPath({
  method: 'get',
  path: '/api/workspaces',
  tags: ['Workspaces'],
  summary: 'List workspaces for current user',
  security,
  responses: {
    200: { description: 'Workspaces list', content: { 'application/json': { schema: success(z.array(WorkspaceSchema)) } } },
    401: { description: 'Unauthorized', content: { 'application/json': { schema: ErrorSchema } } },
  },
});

registry.registerPath({
  method: 'post',
  path: '/api/workspaces',
  tags: ['Workspaces'],
  summary: 'Create a workspace',
  security,
  request: { body: { content: { 'application/json': { schema: CreateWorkspaceSchema } } } },
  responses: {
    201: { description: 'Created', content: { 'application/json': { schema: success(WorkspaceSchema) } } },
    400: { description: 'Validation error', content: { 'application/json': { schema: ErrorSchema } } },
    401: { description: 'Unauthorized', content: { 'application/json': { schema: ErrorSchema } } },
  },
});

registry.registerPath({
  method: 'get',
  path: '/api/workspaces/{workspaceId}',
  tags: ['Workspaces'],
  summary: 'Get workspace by ID',
  security,
  request: { params: z.object({ workspaceId: z.string() }) },
  responses: {
    200: { description: 'Workspace', content: { 'application/json': { schema: success(WorkspaceSchema) } } },
    401: { description: 'Unauthorized', content: { 'application/json': { schema: ErrorSchema } } },
    404: { description: 'Not found', content: { 'application/json': { schema: ErrorSchema } } },
  },
});

registry.registerPath({
  method: 'delete',
  path: '/api/workspaces/{workspaceId}',
  tags: ['Workspaces'],
  summary: 'Delete workspace (ADMIN only)',
  security,
  request: { params: z.object({ workspaceId: z.string() }) },
  responses: {
    204: { description: 'Deleted' },
    401: { description: 'Unauthorized', content: { 'application/json': { schema: ErrorSchema } } },
    403: { description: 'Forbidden', content: { 'application/json': { schema: ErrorSchema } } },
    404: { description: 'Not found', content: { 'application/json': { schema: ErrorSchema } } },
  },
});

registry.registerPath({
  method: 'get',
  path: '/api/workspaces/{workspaceId}/members',
  tags: ['Workspaces'],
  summary: 'List workspace members',
  security,
  request: { params: z.object({ workspaceId: z.string() }) },
  responses: {
    200: { description: 'Members', content: { 'application/json': { schema: success(z.array(MemberSchema)) } } },
    401: { description: 'Unauthorized', content: { 'application/json': { schema: ErrorSchema } } },
    403: { description: 'Forbidden', content: { 'application/json': { schema: ErrorSchema } } },
  },
});

registry.registerPath({
  method: 'post',
  path: '/api/workspaces/{workspaceId}/members',
  tags: ['Workspaces'],
  summary: 'Invite member (ADMIN only)',
  security,
  request: {
    params: z.object({ workspaceId: z.string() }),
    body: { content: { 'application/json': { schema: InviteMemberSchema } } },
  },
  responses: {
    201: { description: 'Invited', content: { 'application/json': { schema: success(MemberSchema) } } },
    400: { description: 'Validation error', content: { 'application/json': { schema: ErrorSchema } } },
    401: { description: 'Unauthorized', content: { 'application/json': { schema: ErrorSchema } } },
    403: { description: 'Forbidden', content: { 'application/json': { schema: ErrorSchema } } },
    409: { description: 'Already a member', content: { 'application/json': { schema: ErrorSchema } } },
  },
});

registry.registerPath({
  method: 'delete',
  path: '/api/workspaces/{workspaceId}/members/{userId}',
  tags: ['Workspaces'],
  summary: 'Remove member (ADMIN only)',
  security,
  request: { params: z.object({ workspaceId: z.string(), userId: z.string() }) },
  responses: {
    204: { description: 'Removed' },
    401: { description: 'Unauthorized', content: { 'application/json': { schema: ErrorSchema } } },
    403: { description: 'Forbidden', content: { 'application/json': { schema: ErrorSchema } } },
    404: { description: 'Not found', content: { 'application/json': { schema: ErrorSchema } } },
  },
});

// ── Project routes ────────────────────────────────────────────────────────────
registry.registerPath({
  method: 'get',
  path: '/api/workspaces/{workspaceId}/projects',
  tags: ['Projects'],
  summary: 'List projects in a workspace',
  security,
  request: { params: z.object({ workspaceId: z.string() }) },
  responses: {
    200: { description: 'Projects', content: { 'application/json': { schema: success(z.array(ProjectSchema)) } } },
    401: { description: 'Unauthorized', content: { 'application/json': { schema: ErrorSchema } } },
    403: { description: 'Forbidden', content: { 'application/json': { schema: ErrorSchema } } },
  },
});

registry.registerPath({
  method: 'post',
  path: '/api/workspaces/{workspaceId}/projects',
  tags: ['Projects'],
  summary: 'Create project (ADMIN only)',
  security,
  request: {
    params: z.object({ workspaceId: z.string() }),
    body: { content: { 'application/json': { schema: CreateProjectSchema } } },
  },
  responses: {
    201: { description: 'Created', content: { 'application/json': { schema: success(ProjectSchema) } } },
    400: { description: 'Validation error', content: { 'application/json': { schema: ErrorSchema } } },
    401: { description: 'Unauthorized', content: { 'application/json': { schema: ErrorSchema } } },
    403: { description: 'Forbidden', content: { 'application/json': { schema: ErrorSchema } } },
  },
});

registry.registerPath({
  method: 'patch',
  path: '/api/workspaces/{workspaceId}/projects/{projectId}',
  tags: ['Projects'],
  summary: 'Update project (ADMIN only)',
  security,
  request: {
    params: z.object({ workspaceId: z.string(), projectId: z.string() }),
    body: { content: { 'application/json': { schema: UpdateProjectSchema } } },
  },
  responses: {
    200: { description: 'Updated', content: { 'application/json': { schema: success(ProjectSchema) } } },
    400: { description: 'Validation error', content: { 'application/json': { schema: ErrorSchema } } },
    401: { description: 'Unauthorized', content: { 'application/json': { schema: ErrorSchema } } },
    403: { description: 'Forbidden', content: { 'application/json': { schema: ErrorSchema } } },
    404: { description: 'Not found', content: { 'application/json': { schema: ErrorSchema } } },
  },
});

registry.registerPath({
  method: 'delete',
  path: '/api/workspaces/{workspaceId}/projects/{projectId}',
  tags: ['Projects'],
  summary: 'Delete project (ADMIN only)',
  security,
  request: { params: z.object({ workspaceId: z.string(), projectId: z.string() }) },
  responses: {
    204: { description: 'Deleted' },
    401: { description: 'Unauthorized', content: { 'application/json': { schema: ErrorSchema } } },
    403: { description: 'Forbidden', content: { 'application/json': { schema: ErrorSchema } } },
    404: { description: 'Not found', content: { 'application/json': { schema: ErrorSchema } } },
  },
});

// ── Task routes ───────────────────────────────────────────────────────────────
const taskParams = z.object({ workspaceId: z.string(), projectId: z.string() });
const taskWithIdParams = taskParams.extend({ taskId: z.string() });

registry.registerPath({
  method: 'get',
  path: '/api/workspaces/{workspaceId}/projects/{projectId}/tasks',
  tags: ['Tasks'],
  summary: 'List tasks in a project',
  security,
  request: { params: taskParams },
  responses: {
    200: { description: 'Tasks', content: { 'application/json': { schema: success(z.array(TaskSchema)) } } },
    401: { description: 'Unauthorized', content: { 'application/json': { schema: ErrorSchema } } },
    403: { description: 'Forbidden', content: { 'application/json': { schema: ErrorSchema } } },
  },
});

registry.registerPath({
  method: 'post',
  path: '/api/workspaces/{workspaceId}/projects/{projectId}/tasks',
  tags: ['Tasks'],
  summary: 'Create task',
  security,
  request: {
    params: taskParams,
    body: { content: { 'application/json': { schema: CreateTaskSchema } } },
  },
  responses: {
    201: { description: 'Created', content: { 'application/json': { schema: success(TaskSchema) } } },
    400: { description: 'Validation error', content: { 'application/json': { schema: ErrorSchema } } },
    401: { description: 'Unauthorized', content: { 'application/json': { schema: ErrorSchema } } },
    403: { description: 'Forbidden', content: { 'application/json': { schema: ErrorSchema } } },
  },
});

registry.registerPath({
  method: 'patch',
  path: '/api/workspaces/{workspaceId}/projects/{projectId}/tasks/{taskId}',
  tags: ['Tasks'],
  summary: 'Update task',
  security,
  request: {
    params: taskWithIdParams,
    body: { content: { 'application/json': { schema: UpdateTaskSchema } } },
  },
  responses: {
    200: { description: 'Updated', content: { 'application/json': { schema: success(TaskSchema) } } },
    400: { description: 'Validation error', content: { 'application/json': { schema: ErrorSchema } } },
    401: { description: 'Unauthorized', content: { 'application/json': { schema: ErrorSchema } } },
    403: { description: 'Forbidden', content: { 'application/json': { schema: ErrorSchema } } },
    404: { description: 'Not found', content: { 'application/json': { schema: ErrorSchema } } },
  },
});

registry.registerPath({
  method: 'delete',
  path: '/api/workspaces/{workspaceId}/projects/{projectId}/tasks/{taskId}',
  tags: ['Tasks'],
  summary: 'Delete task',
  security,
  request: { params: taskWithIdParams },
  responses: {
    204: { description: 'Deleted' },
    401: { description: 'Unauthorized', content: { 'application/json': { schema: ErrorSchema } } },
    403: { description: 'Forbidden', content: { 'application/json': { schema: ErrorSchema } } },
    404: { description: 'Not found', content: { 'application/json': { schema: ErrorSchema } } },
  },
});

registry.registerPath({
  method: 'post',
  path: '/api/workspaces/{workspaceId}/projects/{projectId}/tasks/{taskId}/comments',
  tags: ['Tasks'],
  summary: 'Add comment to task',
  security,
  request: {
    params: taskWithIdParams,
    body: { content: { 'application/json': { schema: CreateCommentSchema } } },
  },
  responses: {
    201: { description: 'Comment added', content: { 'application/json': { schema: success(CommentSchema) } } },
    400: { description: 'Validation error', content: { 'application/json': { schema: ErrorSchema } } },
    401: { description: 'Unauthorized', content: { 'application/json': { schema: ErrorSchema } } },
    403: { description: 'Forbidden', content: { 'application/json': { schema: ErrorSchema } } },
    404: { description: 'Not found', content: { 'application/json': { schema: ErrorSchema } } },
  },
});

registry.registerPath({
  method: 'delete',
  path: '/api/workspaces/{workspaceId}/projects/{projectId}/tasks/{taskId}/comments/{commentId}',
  tags: ['Tasks'],
  summary: 'Delete comment',
  security,
  request: { params: taskWithIdParams.extend({ commentId: z.string() }) },
  responses: {
    204: { description: 'Deleted' },
    401: { description: 'Unauthorized', content: { 'application/json': { schema: ErrorSchema } } },
    403: { description: 'Forbidden', content: { 'application/json': { schema: ErrorSchema } } },
    404: { description: 'Not found', content: { 'application/json': { schema: ErrorSchema } } },
  },
});

// ── Generate spec ─────────────────────────────────────────────────────────────
export function buildOpenApiSpec() {
  const generator = new OpenApiGeneratorV3(registry.definitions);
  return generator.generateDocument({
    openapi: '3.0.0',
    info: {
      title: 'TeamFlow API',
      version: '1.0.0',
      description: 'Collaborative Project & Task Management API',
    },
    servers: [{ url: 'http://localhost:3001', description: 'Local dev' }],
  });
}
