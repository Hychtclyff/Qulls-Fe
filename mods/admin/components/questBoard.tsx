'use client';

import { useState } from 'react';
import {
  CheckCircle2,
  ClipboardList,
  Plus,
  RefreshCw,
  ShieldAlert,
  PlayCircle,
  Terminal,
  Trash2,
} from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/common/components/public/ui/select';
import { ActionButton } from './ui/ActionButton';
import { useTasks } from '../hooks/useTasks';
import type { TaskPriority, TaskStatus } from '../services/tasks.service';

export const QuestBoard = () => {
  const {
    tasks,
    isLoading,
    createTask,
    isCreating,
    updateTask,
    deleteTask,
    syncOdoo,
    isSyncingOdoo,
  } = useTasks();
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('medium');

  const columns: {
    id: TaskStatus;
    label: string;
    color: string;
    bg: string;
    icon: typeof Terminal;
  }[] = [
    {
      id: 'todo',
      label: 'TO DO',
      color: 'border-slate-200',
      bg: 'bg-slate-50',
      icon: Terminal,
    },
    {
      id: 'in_progress',
      label: 'IN PROGRESS',
      color: 'border-blue-200',
      bg: 'bg-blue-50/40',
      icon: PlayCircle,
    },
    {
      id: 'done',
      label: 'DONE',
      color: 'border-emerald-200',
      bg: 'bg-emerald-50/40',
      icon: CheckCircle2,
    },
  ];

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 2) return;
    await createTask({
      title: title.trim(),
      description: description.trim() || null,
      priority,
      status: 'todo',
    });
    setTitle('');
    setDescription('');
    setPriority('medium');
    setShowForm(false);
  };

  return (
    <div className="flex h-full flex-col space-y-4">
      <div className="flex items-end justify-between border-b border-slate-200 pb-4">
        <div>
          <h2 className="flex items-center gap-3 font-mono text-2xl font-bold text-slate-800">
            <ClipboardList className="text-blue-600" size={24} /> Tasks
          </h2>
          <p className="mt-1 text-xs text-slate-500">Manage tasks synced with backend API.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <ActionButton
            variant="ghost"
            onClick={() => syncOdoo?.()}
            disabled={isSyncingOdoo}
          >
            <RefreshCw
              size={15}
              className={isSyncingOdoo ? 'animate-spin' : ''}
            />
            {isSyncingOdoo ? 'Syncing Odoo...' : 'Sync Odoo'}
          </ActionButton>
          <ActionButton variant="accent" onClick={() => setShowForm((prev) => !prev)}>
            <Plus size={16} /> New Task
          </ActionButton>
        </div>
      </div>

      {showForm && (
        <form
          onSubmit={handleCreateSubmit}
          className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm md:grid-cols-4"
        >
          <input
            type="text"
            placeholder="Task title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            minLength={2}
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-800 outline-none focus:border-blue-500"
          />
          <input
            type="text"
            placeholder="Description (optional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-800 outline-none focus:border-blue-500"
          />
          <Select
            value={priority}
            onValueChange={(v) => setPriority(v as TaskPriority)}
          >
            <SelectTrigger
              aria-label="Priority"
              className="h-9 w-28 border-slate-200 bg-white text-xs text-slate-800"
            >
              <SelectValue placeholder="Priority" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="low">Low</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="high">High</SelectItem>
            </SelectContent>
          </Select>
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={isCreating}
              className="flex-1 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {isCreating ? 'Saving...' : 'Save'}
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {isLoading ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {[1, 2, 3].map((idx) => (
            <div key={idx} className="h-64 animate-pulse rounded-2xl bg-slate-100" />
          ))}
        </div>
      ) : (
        <div className="grid min-h-[420px] flex-1 grid-cols-1 gap-6 md:grid-cols-3">
          {columns.map((col) => {
            const colTasks = tasks.filter((t) => t.status === col.id);

            return (
              <div
                key={col.id}
                className={`flex h-full flex-col rounded-2xl border ${col.color} ${col.bg} p-3`}
              >
                <div className="mb-4 flex items-center gap-2 rounded-xl border border-slate-200/80 bg-white p-3 shadow-xs">
                  <col.icon size={16} className="text-slate-600" />
                  <span className="font-mono text-xs font-bold tracking-widest text-slate-700">
                    {col.label}
                  </span>
                  <span className="ml-auto rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                    {colTasks.length}
                  </span>
                </div>
                <div className="custom-scrollbar flex-1 space-y-3 overflow-y-auto pr-1">
                  {colTasks.length === 0 ? (
                    <p className="py-6 text-center text-xs text-slate-400">No tasks</p>
                  ) : (
                    colTasks.map((task) => (
                      <div
                        key={task.id}
                        className="group relative rounded-xl border border-slate-200 bg-white p-4 shadow-xs transition-all hover:border-blue-300"
                      >
                        {task.priority === 'high' && (
                          <div className="absolute top-3 right-3" title="High priority">
                            <ShieldAlert size={14} className="text-red-500" />
                          </div>
                        )}
                        <h4 className="mb-1 text-sm font-bold text-slate-800">{task.title}</h4>
                        {task.description && (
                          <p className="mb-3 line-clamp-2 text-xs text-slate-500">
                            {task.description}
                          </p>
                        )}
                        <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                          <span className="rounded-full bg-slate-100 px-2 py-0.5 font-mono text-[10px] text-slate-600 uppercase">
                            {task.priority}
                          </span>
                          <div className="flex gap-1 opacity-70 transition-opacity group-hover:opacity-100">
                            {col.id !== 'in_progress' && (
                              <button
                                type="button"
                                aria-label={`Move ${task.title} to in progress`}
                                onClick={() =>
                                  updateTask({ id: task.id, payload: { status: 'in_progress' } })
                                }
                                className="rounded-lg p-1.5 transition-colors hover:bg-blue-50 hover:text-blue-600"
                              >
                                <PlayCircle size={14} />
                              </button>
                            )}
                            {col.id !== 'done' && (
                              <button
                                type="button"
                                aria-label={`Mark ${task.title} as done`}
                                onClick={() =>
                                  updateTask({ id: task.id, payload: { status: 'done' } })
                                }
                                className="rounded-lg p-1.5 transition-colors hover:bg-emerald-50 hover:text-emerald-600"
                              >
                                <CheckCircle2 size={14} />
                              </button>
                            )}
                            <button
                              type="button"
                              aria-label={`Delete ${task.title}`}
                              onClick={() => deleteTask(task.id)}
                              className="rounded-lg p-1.5 transition-colors hover:bg-red-50 hover:text-red-600"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
