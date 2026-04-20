import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useParams, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CreateProjectSchema, type CreateProjectDto } from '@teamflow/types';
import { projectsApi } from '../api/projects';
import { workspacesApi } from '../api/workspaces';

export default function WorkspacePage() {
  const { workspaceId } = useParams<{ workspaceId: string }>();
  const qc = useQueryClient();

  const { data: ws } = useQuery({
    queryKey: ['workspace', workspaceId],
    queryFn: () => workspacesApi.getById(workspaceId!),
  });

  const { data: projects, isLoading } = useQuery({
    queryKey: ['projects', workspaceId],
    queryFn: () => projectsApi.list(workspaceId!),
  });

  const { register, handleSubmit, reset, formState: { errors } } = useForm<CreateProjectDto>({
    resolver: zodResolver(CreateProjectSchema),
  });

  const create = useMutation({
    mutationFn: (dto: CreateProjectDto) => projectsApi.create(workspaceId!, dto),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['projects', workspaceId] }); reset(); },
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b px-6 py-4 flex items-center gap-3">
        <Link to="/" className="text-sm text-gray-500 hover:text-gray-900">← Workspaces</Link>
        <span className="text-gray-300">/</span>
        <h1 className="text-xl font-bold text-gray-900">{ws?.data?.name ?? '…'}</h1>
      </header>
      <main className="max-w-3xl mx-auto py-10 px-4">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Projects</h2>
        <form onSubmit={handleSubmit((d) => create.mutate(d))} className="flex gap-2 mb-6">
          <input {...register('name')} placeholder="New project name" className="flex-1 border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          <button type="submit" disabled={create.isPending} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm disabled:opacity-50">Create</button>
        </form>
        {errors.name && <p className="text-red-500 text-xs mb-3">{errors.name.message}</p>}
        {isLoading ? (
          <p className="text-gray-400 text-sm">Loading…</p>
        ) : (
          <ul className="space-y-2">
            {projects?.data?.map((p) => (
              <li key={p.id}>
                <Link to={`/workspaces/${workspaceId}/projects/${p.id}`} className="block bg-white border rounded-lg px-4 py-3 hover:border-blue-400 transition-colors">
                  <span className="font-medium text-gray-800">{p.name}</span>
                  {p.description && <p className="text-sm text-gray-500 mt-0.5">{p.description}</p>}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}
