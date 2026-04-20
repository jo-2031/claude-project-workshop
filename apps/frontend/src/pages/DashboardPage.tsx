import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CreateWorkspaceSchema, type CreateWorkspaceDto } from '@teamflow/types';
import { workspacesApi } from '../api/workspaces';
import { useAuthStore } from '../stores/auth';
import { authApi } from '../api/auth';
import { useNavigate } from 'react-router-dom';

export default function DashboardPage() {
  const navigate = useNavigate();
  const setUser = useAuthStore((s) => s.setUser);
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['workspaces'],
    queryFn: () => workspacesApi.list(),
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

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b px-6 py-4 flex justify-between items-center">
        <h1 className="text-xl font-bold text-gray-900">TeamFlow</h1>
        <button onClick={() => logout.mutate()} className="text-sm text-gray-500 hover:text-gray-900">Sign out</button>
      </header>
      <main className="max-w-3xl mx-auto py-10 px-4">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-gray-800">Workspaces</h2>
        </div>
        <form onSubmit={handleSubmit((d) => create.mutate(d))} className="flex gap-2 mb-6">
          <input {...register('name')} placeholder="New workspace name" className="flex-1 border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          <button type="submit" disabled={create.isPending} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm disabled:opacity-50">Create</button>
        </form>
        {errors.name && <p className="text-red-500 text-xs mb-3">{errors.name.message}</p>}
        {isLoading ? (
          <p className="text-gray-400 text-sm">Loading…</p>
        ) : (
          <ul className="space-y-2">
            {data?.data?.map((ws) => (
              <li key={ws.id}>
                <Link to={`/workspaces/${ws.id}`} className="block bg-white border rounded-lg px-4 py-3 hover:border-blue-400 transition-colors">
                  <span className="font-medium text-gray-800">{ws.name}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}
