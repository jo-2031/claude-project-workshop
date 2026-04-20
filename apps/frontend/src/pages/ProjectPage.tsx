import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useParams, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CreateTaskSchema, type CreateTaskDto, type Task } from '@teamflow/types';
import { tasksApi } from '../api/tasks';

const STATUS_LABELS = { TODO: 'To Do', IN_PROGRESS: 'In Progress', DONE: 'Done' } as const;
const PRIORITY_COLORS = { LOW: 'bg-gray-100 text-gray-600', MEDIUM: 'bg-yellow-100 text-yellow-700', HIGH: 'bg-red-100 text-red-700' } as const;

function TaskCard({ task, projectId }: { task: Task; projectId: string }) {
  const qc = useQueryClient();
  const statusMutation = useMutation({
    mutationFn: (status: Task['status']) => tasksApi.update(projectId, task.id, { status }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['tasks', projectId] }),
  });

  return (
    <div className="bg-white border rounded-lg px-4 py-3">
      <div className="flex items-start justify-between gap-2">
        <p className="font-medium text-gray-800 text-sm">{task.title}</p>
        <span className={`text-xs px-2 py-0.5 rounded-full font-medium shrink-0 ${PRIORITY_COLORS[task.priority]}`}>{task.priority}</span>
      </div>
      {task.description && <p className="text-xs text-gray-500 mt-1">{task.description}</p>}
      <div className="flex gap-2 mt-2">
        {(Object.keys(STATUS_LABELS) as Array<Task['status']>).map((s) => (
          <button key={s} onClick={() => statusMutation.mutate(s)}
            className={`text-xs px-2 py-0.5 rounded-full border ${task.status === s ? 'bg-blue-600 text-white border-blue-600' : 'text-gray-500 hover:border-blue-400'}`}>
            {STATUS_LABELS[s]}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function ProjectPage() {
  const { workspaceId, projectId } = useParams<{ workspaceId: string; projectId: string }>();
  const qc = useQueryClient();

  const { data: tasks, isLoading } = useQuery({
    queryKey: ['tasks', projectId],
    queryFn: () => tasksApi.list(projectId!),
  });

  const { register, handleSubmit, reset, formState: { errors } } = useForm<CreateTaskDto>({
    resolver: zodResolver(CreateTaskSchema),
  });

  const create = useMutation({
    mutationFn: (dto: CreateTaskDto) => tasksApi.create(projectId!, dto),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['tasks', projectId] }); reset(); },
  });

  const grouped = { TODO: [], IN_PROGRESS: [], DONE: [] } as Record<Task['status'], Task[]>;
  tasks?.data?.forEach((t) => grouped[t.status]?.push(t));

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b px-6 py-4 flex items-center gap-3">
        <Link to={`/workspaces/${workspaceId}`} className="text-sm text-gray-500 hover:text-gray-900">← Projects</Link>
        <span className="text-gray-300">/</span>
        <h1 className="text-xl font-bold text-gray-900">Tasks</h1>
      </header>
      <main className="max-w-5xl mx-auto py-10 px-4">
        <form onSubmit={handleSubmit((d) => create.mutate(d))} className="flex gap-2 mb-8">
          <input {...register('title')} placeholder="New task title" className="flex-1 border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          <button type="submit" disabled={create.isPending} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm disabled:opacity-50">Add task</button>
        </form>
        {errors.title && <p className="text-red-500 text-xs mb-3">{errors.title.message}</p>}
        {isLoading ? (
          <p className="text-gray-400 text-sm">Loading…</p>
        ) : (
          <div className="grid grid-cols-3 gap-4">
            {(Object.keys(STATUS_LABELS) as Array<Task['status']>).map((status) => (
              <div key={status}>
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">{STATUS_LABELS[status]}</h3>
                <div className="space-y-2">
                  {grouped[status].map((t) => (
                    <TaskCard key={t.id} task={t} projectId={projectId!} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
