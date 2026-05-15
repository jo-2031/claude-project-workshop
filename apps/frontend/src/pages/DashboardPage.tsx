import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CreateWorkspaceSchema, type CreateWorkspaceDto } from '@teamflow/types';
import { workspacesApi } from '../api/workspaces';
import { authApi } from '../api/auth';
import { useAuthStore } from '../stores/auth';

export default function DashboardPage() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['workspaces'],
    queryFn: workspacesApi.list,
    staleTime: 60_000,
  });

  const { register, handleSubmit, reset, formState: { errors } } = useForm<CreateWorkspaceDto>({
    resolver: zodResolver(CreateWorkspaceSchema),
  });

  const create = useMutation({
    mutationFn: workspacesApi.create,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['workspaces'] }); reset(); },
  });

  const logout = useMutation({
    mutationFn: authApi.logout,
    onSuccess: () => { setUser(null); navigate('/login'); },
  });

  const workspaces = data?.data ?? [];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Nav */}
      <header className="bg-white border-b px-6 py-4 flex justify-between items-center shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold text-sm">T</div>
          <h1 className="text-lg font-bold text-gray-900">TeamFlow</h1>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-600">👋 {user?.name}</span>
          <button
            onClick={() => logout.mutate()}
            className="text-sm text-gray-500 hover:text-gray-900 px-3 py-1.5 rounded-lg hover:bg-gray-100 transition-colors"
          >
            Sign out
          </button>
        </div>
      </header>

      <main className="max-w-3xl mx-auto py-10 px-4">
        {/* Create form */}
        <div className="bg-white border rounded-xl p-5 shadow-sm mb-8">
          <h2 className="text-sm font-semibold text-gray-700 mb-3">Create a workspace</h2>
          <form onSubmit={handleSubmit((d) => create.mutate(d))} className="flex gap-2">
            <input
              {...register('name')}
              placeholder="e.g. Design Team, Engineering, Marketing…"
              className="flex-1 border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="submit"
              disabled={create.isPending}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium disabled:opacity-50 transition-colors whitespace-nowrap"
            >
              {create.isPending ? 'Creating…' : '+ New workspace'}
            </button>
          </form>
          {errors.name && <p className="text-red-500 text-xs mt-2">{errors.name.message}</p>}
        </div>

        {/* Workspace list */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-gray-800">Your workspaces</h2>
          <span className="text-sm text-gray-400">{workspaces.length} workspace{workspaces.length !== 1 ? 's' : ''}</span>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-16 bg-gray-200 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : workspaces.length === 0 ? (
          <div className="text-center py-16 bg-white border rounded-xl">
            <p className="text-4xl mb-3">🏗️</p>
            <p className="font-semibold text-gray-700 mb-1">No workspaces yet</p>
            <p className="text-sm text-gray-500">Create one above to get started.</p>
          </div>
        ) : (
          <ul className="space-y-3">
            {workspaces.map((ws) => (
              <li key={ws.id}>
                <Link
                  to={`/workspaces/${ws.id}`}
                  className="flex items-center gap-4 bg-white border rounded-xl px-5 py-4 hover:border-blue-400 hover:shadow-sm transition-all group"
                >
                  <div className="w-10 h-10 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-lg shrink-0">
                    {ws.name[0].toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-800 group-hover:text-blue-700 transition-colors truncate">
                      {ws.name}
                    </p>
                  </div>
                  <span className="text-gray-300 group-hover:text-blue-400 transition-colors text-lg">→</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}
