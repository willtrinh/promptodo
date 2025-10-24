'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';

import { STORAGE_KEY } from '../constants';
import type { Task } from '../types';
import { rebalanceTasks, splitTasks } from '../utils';

type TaskStateUpdater = React.SetStateAction<Task[]>;

function readStoredTasks(): Task[] {
  if (typeof window === 'undefined') {
    return [];
  }

  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      return [];
    }

    const parsed = JSON.parse(stored) as Task[];
    if (Array.isArray(parsed)) {
      return rebalanceTasks(parsed);
    }
  } catch (error) {
    console.warn('Failed to read stored tasks', error);
  }

  return [];
}

export function useTaskManager() {
  const [tasksState, setTasksState] = useState<Task[]>(() => readStoredTasks());

  useEffect(() => {
    if (typeof window === 'undefined') return;

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasksState));
    } catch (error) {
      console.warn('Failed to persist tasks', error);
    }
  }, [tasksState]);

  const setTasks = useCallback((updater: TaskStateUpdater) => {
    setTasksState((previous) => {
      const next =
        typeof updater === 'function'
          ? (updater as (value: Task[]) => Task[])(previous)
          : updater;
      return rebalanceTasks(next);
    });
  }, []);

  const tasks = tasksState;

  const { active: activeTasks, completed: completedTasks } = useMemo(
    () => splitTasks(tasks),
    [tasks],
  );

  const hasTasks = tasks.length > 0;
  const hasActiveTasks = activeTasks.length > 0;
  const hasCompletedTasks = completedTasks.length > 0;

  const activeTaskIds = useMemo(
    () => activeTasks.map((task) => task.id),
    [activeTasks],
  );

  return {
    tasks,
    setTasks,
    activeTasks,
    completedTasks,
    hasTasks,
    hasActiveTasks,
    hasCompletedTasks,
    activeTaskIds,
  };
}
