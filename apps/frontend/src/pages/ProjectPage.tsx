import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useParams, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CreateTaskSchema, type CreateTaskDto, type Task, type Comment } from '@teamflow/types';
import { tasksApi } from '../api/tasks';
import { workspacesApi } from '../api/workspaces';

const COLUMNS: { status: Task['status']; label: string; color: string; dot: string }[] = [
  { status: 'TODO',        label: 'To Do',       color: 'border-slate-300',  dot: 'bg-slate-400' },
  { status: 'IN_PROGRESS', label: 'In Progress',  color: 'border-blue-400',   dot: 'bg-blue-500' },
  { status: 'DONE',        label: 'Done',         color: 'border-emerald-400', dot: 'bg-emerald-500' },
];

const PRIORITY_STYLES = {
  LOW:    'bg-slate-100 text-slate-600',
  MEDIUM: 'bg-amber-100 text-amber-700',
  HIGH:   'bg-red-100 text-red-600',
};

const PRIORITY_BORDER = {
  LOW:    'border-l-slate-300',
  MEDIUM: 'border-l-amber-400',
  HIGH:   'border-l-red-500',
};

function formatDate(iso: string | null) {
  if (!iso) return null;
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function isOverdue(iso: string | null) {
  if (!iso) return false;
  return new Date(iso) < new Date();
}

function Avatar({ name }: { name?: string }) {
  if (!name) return null;
  return (
    <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-indigo-100 text-indigo-700 text-xs font-semibold shrink-0">
      {name[0].toUpperCase()}
    </span>
  );
}

function TaskCard({ task, onClick }: { task: Task; onClick: () => void }) {
  const overdue = isOverdue(task.dueDate);
  return (
    <button
      onClick={onClick}
      className={`w-full text-left bg-white border border-l-4 ${PRIORITY_BORDER[task.priority]} rounded-lg px-3 py-3 shadow-sm hover:shadow-md transition-shadow group`}
    >
      <div className="flex items-start justify-between gap-2 mb-1.5">
        <p className="font-medium text-gray-800 text-sm leading-snug group-hover:text-blue-700 transition-colors">{task.title}</p>
        <span className={`text-xs px-1.5 py-0.5 rounded font-medium shrink-0 ${PRIORITY_STYLES[task.priority]}`}>
          {task.priority}
        </span>
      </div>
      {task.description && (
        <p className="text-xs text-gray-500 mb-2 line-clamp-2">{task.description}</p>
      )}
      <div className="flex items-center justify-between mt-2">
        <Avatar name={task.assignee?.name} />
        {task.dueDate && (
          <span className={`text-xs flex items-center gap-1 ${overdue ? 'text-red-500 font-medium' : 'text-gray-400'}`}>
            📅 {formatDate(task.dueDate)}
          </span>
        )}
      </div>
    </button>
  );
}

function TaskModal({
  task,
  workspaceId,
  projectId,
  members,
  onClose,
}: {
  task: Task;
  workspaceId: string;
  projectId: string;
  members: { userId: string; user: { id: string; name: string; email: string } }[];
  onClose: () => void;
}) {
  const qc = useQueryClient();
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description ?? '');
  const [editingTitle, setEditingTitle] = useState(false);
  const [comment, setComment] = useState('');

  const update = useMutation({
    mutationFn: (dto: Partial<CreateTaskDto>) =>
      tasksApi.update(workspaceId, projectId, task.id, dto),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['tasks', workspaceId, projectId] }),
  });

  const deleteTask = useMutation({
    mutationFn: () => tasksApi.delete(workspaceId, projectId, task.id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['tasks', workspaceId, projectId] });
      onClose();
    },
  });

  const addComment = useMutation({
    mutationFn: () => tasksApi.addComment(workspaceId, projectId, task.id, { body: comment }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['tasks', workspaceId, projectId] });
      setComment('');
    },
  });

  const deleteComment = useMutation({
    mutationFn: (commentId: string) =>
      tasksApi.deleteComment(workspaceId, projectId, task.id, commentId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['tasks', workspaceId, projectId] }),
  });

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-end">
      <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" onClick={onClose} />
      <div className="relative h-full w-full max-w-lg bg-white shadow-2xl overflow-y-auto flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b sticky top-0 bg-white z-10">
          <span className={`text-xs px-2 py-0.5 rounded font-semibold ${PRIORITY_STYLES[task.priority]}`}>
            {task.priority}
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => deleteTask.mutate()}
              disabled={deleteTask.isPending}
              className="text-xs text-red-500 hover:text-red-700 px-2 py-1 rounded hover:bg-red-50 transition-colors"
            >
              {deleteTask.isPending ? 'Deleting…' : 'Delete task'}
            </button>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl leading-none">×</button>
          </div>
        </div>

        <div className="flex-1 px-6 py-5 space-y-6">
          {/* Title */}
          <div>
            {editingTitle ? (
              <input
                autoFocus
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                onBlur={() => {
                  setEditingTitle(false);
                  if (title.trim() && title !== task.title) update.mutate({ title: title.trim() });
                }}
                onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()}
                className="w-full text-xl font-bold text-gray-900 border-b-2 border-blue-500 outline-none pb-1 bg-transparent"
              />
            ) : (
              <h2
                className="text-xl font-bold text-gray-900 cursor-pointer hover:text-blue-700 transition-colors"
                onClick={() => setEditingTitle(true)}
              >
                {task.title}
              </h2>
            )}
            <p className="text-xs text-gray-400 mt-1">Click title to edit</p>
          </div>

          {/* Status */}
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Status</p>
            <div className="flex gap-2">
              {COLUMNS.map((col) => (
                <button
                  key={col.status}
                  onClick={() => update.mutate({ status: col.status })}
                  className={`text-sm px-3 py-1.5 rounded-full border transition-colors ${
                    task.status === col.status
                      ? 'bg-gray-900 text-white border-gray-900'
                      : 'text-gray-600 border-gray-200 hover:border-gray-400'
                  }`}
                >
                  {col.label}
                </button>
              ))}
            </div>
          </div>

          {/* Priority */}
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Priority</p>
            <div className="flex gap-2">
              {(['LOW', 'MEDIUM', 'HIGH'] as const).map((p) => (
                <button
                  key={p}
                  onClick={() => update.mutate({ priority: p })}
                  className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${
                    task.priority === p
                      ? `${PRIORITY_STYLES[p]} border-transparent font-semibold`
                      : 'text-gray-500 border-gray-200 hover:border-gray-400'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          {/* Assignee */}
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Assignee</p>
            <select
              value={task.assigneeId ?? ''}
              onChange={(e) => update.mutate({ assigneeId: e.target.value || null })}
              className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Unassigned</option>
              {members.map((m) => (
                <option key={m.userId} value={m.userId}>{m.user.name}</option>
              ))}
            </select>
          </div>

          {/* Due date */}
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Due date</p>
            <input
              type="date"
              value={task.dueDate ? task.dueDate.split('T')[0] : ''}
              onChange={(e) => update.mutate({ dueDate: e.target.value ? new Date(e.target.value).toISOString() : null })}
              className="border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Description */}
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Description</p>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              onBlur={() => {
                if (description !== (task.description ?? '')) update.mutate({ description });
              }}
              rows={4}
              placeholder="Add a description…"
              className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            />
          </div>

          {/* Comments */}
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
              Comments {task.comments?.length ? `(${task.comments.length})` : ''}
            </p>
            <div className="space-y-3 mb-4">
              {(task.comments as Comment[] ?? []).map((c) => (
                <div key={c.id} className="flex gap-3 group">
                  <Avatar name={c.author?.name} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-xs font-semibold text-gray-700">{c.author?.name}</span>
                      <span className="text-xs text-gray-400">{formatDate(c.createdAt)}</span>
                    </div>
                    <p className="text-sm text-gray-700 break-words">{c.body}</p>
                  </div>
                  <button
                    onClick={() => deleteComment.mutate(c.id)}
                    className="text-xs text-gray-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey && comment.trim()) {
                    e.preventDefault();
                    addComment.mutate();
                  }
                }}
                placeholder="Write a comment… (Enter to send)"
                rows={2}
                className="flex-1 border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              />
              <button
                onClick={() => comment.trim() && addComment.mutate()}
                disabled={!comment.trim() || addComment.isPending}
                className="self-end bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-lg text-sm disabled:opacity-40 transition-colors"
              >
                Send
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function AddTaskForm({
  defaultStatus,
  workspaceId,
  projectId,
  onDone,
}: {
  defaultStatus: Task['status'];
  workspaceId: string;
  projectId: string;
  onDone: () => void;
}) {
  const qc = useQueryClient();
  const { register, handleSubmit, reset, formState: { errors } } = useForm<CreateTaskDto>({
    resolver: zodResolver(CreateTaskSchema),
    defaultValues: { status: defaultStatus, priority: 'MEDIUM' },
  });

  const create = useMutation({
    mutationFn: (dto: CreateTaskDto) => tasksApi.create(workspaceId, projectId, dto),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['tasks', workspaceId, projectId] });
      reset();
      onDone();
    },
  });

  return (
    <form onSubmit={handleSubmit((d) => create.mutate(d))} className="bg-white border rounded-lg p-3 shadow-sm space-y-2">
      <input
        {...register('title')}
        autoFocus
        placeholder="Task title"
        className="w-full text-sm border rounded px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
      {errors.title && <p className="text-red-500 text-xs">{errors.title.message}</p>}
      <textarea
        {...register('description')}
        placeholder="Description (optional)"
        rows={2}
        className="w-full text-sm border rounded px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
      />
      <div className="flex gap-2">
        <select {...register('priority')} className="text-xs border rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-blue-500">
          <option value="LOW">Low</option>
          <option value="MEDIUM">Medium</option>
          <option value="HIGH">High</option>
        </select>
        <input
          {...register('dueDate')}
          type="date"
          className="text-xs border rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-blue-500"
        />
      </div>
      <div className="flex gap-2 pt-1">
        <button
          type="submit"
          disabled={create.isPending}
          className="bg-blue-600 hover:bg-blue-700 text-white text-xs px-3 py-1.5 rounded-lg disabled:opacity-50 transition-colors"
        >
          {create.isPending ? 'Adding…' : 'Add task'}
        </button>
        <button type="button" onClick={onDone} className="text-xs text-gray-500 hover:text-gray-700 px-2 py-1.5">
          Cancel
        </button>
      </div>
    </form>
  );
}

export default function ProjectPage() {
  const { workspaceId, projectId } = useParams<{ workspaceId: string; projectId: string }>();
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [addingIn, setAddingIn] = useState<Task['status'] | null>(null);

  const { data: tasksData, isLoading } = useQuery({
    queryKey: ['tasks', workspaceId, projectId],
    queryFn: () => tasksApi.list(workspaceId!, projectId!),
    staleTime: 30_000,
  });

  const { data: membersData } = useQuery({
    queryKey: ['members', workspaceId],
    queryFn: () => workspacesApi.listMembers(workspaceId!),
    staleTime: 60_000,
  });

  const tasks = tasksData?.data ?? [];
  const members = (membersData?.data ?? []) as { userId: string; user: { id: string; name: string; email: string } }[];

  const grouped = {
    TODO: tasks.filter((t) => t.status === 'TODO'),
    IN_PROGRESS: tasks.filter((t) => t.status === 'IN_PROGRESS'),
    DONE: tasks.filter((t) => t.status === 'DONE'),
  };

  const liveTask = selectedTask
    ? tasks.find((t) => t.id === selectedTask.id) ?? selectedTask
    : null;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b px-6 py-4 flex items-center gap-3 sticky top-0 z-20 shadow-sm">
        <Link to={`/workspaces/${workspaceId}`} className="text-sm text-gray-500 hover:text-gray-900 transition-colors">
          ← Projects
        </Link>
        <span className="text-gray-300">/</span>
        <h1 className="text-xl font-bold text-gray-900">Kanban Board</h1>
        <div className="ml-auto flex items-center gap-3">
          <span className="text-sm text-gray-500">{tasks.length} task{tasks.length !== 1 ? 's' : ''}</span>
        </div>
      </header>

      {/* Board */}
      <main className="flex-1 p-6 overflow-x-auto">
        {isLoading ? (
          <div className="grid grid-cols-3 gap-4">
            {COLUMNS.map((col) => (
              <div key={col.status} className="space-y-3">
                <div className="h-5 bg-gray-200 rounded w-24 animate-pulse" />
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-20 bg-gray-200 rounded-lg animate-pulse" />
                ))}
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-4 min-w-[720px]">
            {COLUMNS.map((col) => {
              const colTasks = grouped[col.status];
              return (
                <div key={col.status} className="flex flex-col gap-3">
                  {/* Column header */}
                  <div className={`flex items-center gap-2 pb-2 border-b-2 ${col.color}`}>
                    <span className={`w-2 h-2 rounded-full ${col.dot}`} />
                    <span className="text-sm font-semibold text-gray-700">{col.label}</span>
                    <span className="ml-auto text-xs font-medium text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
                      {colTasks.length}
                    </span>
                  </div>

                  {/* Task cards */}
                  <div className="space-y-2 flex-1">
                    {colTasks.length === 0 && addingIn !== col.status && (
                      <p className="text-xs text-gray-400 text-center py-4">No tasks yet</p>
                    )}
                    {colTasks.map((task) => (
                      <TaskCard
                        key={task.id}
                        task={task}
                        onClick={() => setSelectedTask(task)}
                      />
                    ))}
                  </div>

                  {/* Add task */}
                  {addingIn === col.status ? (
                    <AddTaskForm
                      defaultStatus={col.status}
                      workspaceId={workspaceId!}
                      projectId={projectId!}
                      onDone={() => setAddingIn(null)}
                    />
                  ) : (
                    <button
                      onClick={() => setAddingIn(col.status)}
                      className="text-xs text-gray-400 hover:text-blue-600 flex items-center gap-1 py-2 rounded-lg hover:bg-blue-50 px-2 transition-colors"
                    >
                      + Add task
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Task detail modal */}
      {liveTask && (
        <TaskModal
          task={liveTask}
          workspaceId={workspaceId!}
          projectId={projectId!}
          members={members}
          onClose={() => setSelectedTask(null)}
        />
      )}
    </div>
  );
}
