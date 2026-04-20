import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { authRouter } from './routes/auth';
import { workspaceRouter } from './routes/workspace';
import { projectRouter } from './routes/project';
import { taskRouter } from './routes/task';

const app = express();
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
app.use('/api/projects/:projectId/tasks', taskRouter);

app.get('/api/health', (_req, res) => {
  res.json({ data: { status: 'ok' }, error: null });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

export default app;
