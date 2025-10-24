import type { Task } from './types';

export function createTaskId() {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function rebalanceTasks(tasks: Task[]): Task[] {
  const active: Task[] = [];
  const completed: Task[] = [];

  for (const task of tasks) {
    if (task.completed) {
      completed.push(task);
    } else {
      active.push(task);
    }
  }

  return [...active, ...completed];
}

export function splitTasks(tasks: Task[]) {
  const active: Task[] = [];
  const completed: Task[] = [];

  for (const task of tasks) {
    if (task.completed) {
      completed.push(task);
    } else {
      active.push(task);
    }
  }

  return { active, completed };
}

