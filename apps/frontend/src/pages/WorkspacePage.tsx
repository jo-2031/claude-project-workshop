import { useState } from 'react';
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
  const [showForm, setShowForm] = useState(false);

  const { data: ws } = useQuery({
    queryKey: ['workspace', workspaceId],
    queryFn: () => workspacesApi.getById(workspaceId!),
    staleTime: 60_000,
  });

  const { data: projects, isLoading } = useQuery({
    queryKey: ['projects', workspaceId],
    queryFn: () => projectsApi.list(workspaceId!),
    staleTime: 30_000,
  });

  const { register, handleSubmit, reset, formState: { errors } } = useForm<CreateProjectDto>({
    resolver: zodResolver(CreateProjectSchema),
  });

  const create = useMutation({
    mutationFn: (dto: CreateProjectDto) => projectsApi.create(workspaceId!, dto),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['projects', workspaceId] });
      reset();
      setShowForm(false);
    },
  });

  const deleteProject = useMutation({
    mutationFn: (projectId: string) => projectsApi.delete(workspaceId!, projectId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['projects', workspaceId] }),
  });

  const projectList = projects?.data ?? [];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b px-6 py-4 flex items-center gap-3 shadow-sm sticky top-0 z-10">
        <Link to="/" className="text-sm text-gray-500 hover:text-gray-900 transition-colors">← Workspaces</Link>
        <span className="text-gray-300">/</span>
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-md bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-sm">
            {ws?.data?.name?.[0]?.toUpperCase() ?? '…'}
          </div>
          <h1 className="text-lg font-bold text-gray-900">{ws?.data?.name ?? '…'}</h1>
        </div>
      </header>

      <main className="max-w-3xl mx-auto py-10 px-4">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-base font-semibold text-gray-800">Projects</h2>
          <button
            onClick={() => setShowForm((v) => !v)}
            className="bg-blue-600 hover:bg-blue-700 text-white text-sm px-4 py-2 rounded-lg font-medium transition-colors"
          >
            + New project
          </button>
        </div>

        {/* Create form */}
        {showForm && (
          <div className="bg-white border rounded-xl p-5 shadow-sm mb-6">
            <h3 className="text-sm font-semibold text-gray-700 mb-3">New project</h3>
            <form onSubmit={handleSubmit((d) => create.mutate(d))} className="space-y-3">
              <div>
                <input
                  {...register('name')}
                  autoFocus
                  placeholder="Project name"
                  className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>}
              </div>
              <textarea
                {...register('description')}
                placeholder="Description (optional)"
                rows={2}
                className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              />
              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={create.isPending}
                  className="bg-blue-600 hover:bg-blue-700 text-white text-sm px-4 py-2 rounded-lg font-medium disabled:opacity-50 transition-colors"
                >
                  {create.isPending ? 'Creating…' : 'Create project'}
                </button>
                <button
                  type="button"
                  onClick={() => { setShowForm(false); reset(); }}
                  className="text-sm text-gray-500 hover:text-gray-700 px-3 py-2 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Project list */}
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2].map((i) => (
              <div key={i} className="h-20 bg-gray-200 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : projectList.length === 0 ? (
          <div className="text-center py-16 bg-white border rounded-xl">
            <p className="text-4xl mb-3">📋</p>
            <p className="font-semibold text-gray-700 mb-1">No projects yet</p>
            <p className="text-sm text-gray-500">Create a project to start tracking tasks.</p>
          </div>
        ) : (
          <ul className="space-y-3">
            {projectList.map((p) => (
              <li key={p.id} className="group">
                <div className="flex items-center bg-white border rounded-xl hover:border-blue-400 hover:shadow-sm transition-all">
                  <Link
                    to={`/workspaces/${workspaceId}/projects/${p.id}`}
                    className="flex-1 px-5 py-4 min-w-0"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center text-sm font-bold shrink-0">
                        {p.name[0].toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-gray-800 group-hover:text-blue-700 transition-colors truncate">
                          {p.name}
                        </p>
                        {p.description && (
                          <p className="text-sm text-gray-500 truncate mt-0.5">{p.description}</p>
                        )}
                      </div>
                    </div>
                  </Link>
                  <button
                    onClick={() => deleteProject.mutate(p.id)}
                    disabled={deleteProject.isPending}
                    className="opacity-0 group-hover:opacity-100 transition-opacity mr-4 text-xs text-gray-400 hover:text-red-500 px-2 py-1 rounded hover:bg-red-50 transition-colors"
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}
