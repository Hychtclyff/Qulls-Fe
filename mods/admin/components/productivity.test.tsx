import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import React from 'react';
import { QuestBoard } from './questBoard';
import { Schedule } from './schedule';
import { useTasks } from '../hooks/useTasks';
import { useSchedules } from '../hooks/useSchedules';

vi.mock('../hooks/useTasks', () => ({
  useTasks: vi.fn(),
}));

vi.mock('../hooks/useSchedules', () => ({
  useSchedules: vi.fn(),
}));

const mockedUseTasks = vi.mocked(useTasks);
const mockedUseSchedules = vi.mocked(useSchedules);

describe('Phase 4 Admin Productivity Components', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders QuestBoard tasks from API and triggers status update', () => {
    const updateTask = vi.fn();
    mockedUseTasks.mockReturnValue({
      tasks: [
        {
          id: 1,
          title: 'Ship DESIGN.md',
          description: 'Finalize design contract',
          status: 'todo',
          priority: 'high',
          dueDate: null,
          createdAt: '2026-05-01T00:00:00.000Z',
          updatedAt: '2026-05-01T00:00:00.000Z',
        },
      ],
      isLoading: false,
      isError: false,
      createTask: vi.fn(),
      isCreating: false,
      updateTask,
      deleteTask: vi.fn(),
      syncOdoo: vi.fn(),
      isSyncingOdoo: false,
    });

    render(<QuestBoard />);
    expect(screen.getByText('Ship DESIGN.md')).toBeTruthy();

    fireEvent.click(screen.getByLabelText('Mark Ship DESIGN.md as done'));
    expect(updateTask).toHaveBeenCalledWith({
      id: 1,
      payload: { status: 'done' },
    });
  });

  it('renders Schedule events from API and handles delete', () => {
    const deleteSchedule = vi.fn();
    mockedUseSchedules.mockReturnValue({
      schedules: [
        {
          id: 10,
          title: 'Sprint Sync',
          description: 'Weekly review',
          startTime: '2026-05-01T09:00:00.000Z',
          endTime: '2026-05-01T10:00:00.000Z',
          category: 'work',
          createdAt: '2026-05-01T00:00:00.000Z',
          updatedAt: '2026-05-01T00:00:00.000Z',
        },
      ],
      isLoading: false,
      isError: false,
      createSchedule: vi.fn(),
      isCreating: false,
      updateSchedule: vi.fn(),
      deleteSchedule,
      syncGoogle: vi.fn(),
      isSyncingGoogle: false,
    });

    render(<Schedule />);
    fireEvent.click(screen.getByText('Timeline'));
    expect(screen.getByText('Sprint Sync')).toBeTruthy();

    fireEvent.click(screen.getByLabelText('Delete Sprint Sync'));
    expect(deleteSchedule).toHaveBeenCalledWith(10);
  });
});
