import { config } from 'dotenv';
import { resolve } from 'path';
config({ path: resolve(__dirname, '../.env'), override: true });

import express, { type Express } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import swaggerUi from 'swagger-ui-express';
import { authRouter } from './routes/auth';
import { workspaceRouter } from './routes/workspace';
import { projectRouter } from './routes/project';
import { taskRouter } from './routes/task';
import { errorHandler } from './middleware/errorHandler';
import { buildOpenApiSpec } from './docs/openapi';

const app: Express = express();
const PORT = process.env.PORT ?? 3001;

app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL ?? 'http://localhost:5173',
  credentials: true,
}));
app.use(express.json());
app.use(cookieParser());

app.use('/api/auth', authRouter);
app.use('/api/workspaces', workspaceRouter);
app.use('/api/workspaces/:workspaceId/projects', projectRouter);
app.use('/api/workspaces/:workspaceId/projects/:projectId/tasks', taskRouter);

app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(buildOpenApiSpec()));

app.get('/api/health', (_req, res) => {
  res.json({ data: { status: 'ok' }, error: null });
});

app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

export default app;
