"use client";

import { AnimatePresence, Reorder, motion } from "framer-motion";
import {
  CheckCircle2,
  Clock3,
  GripVertical,
  ListChecks,
  PencilLine,
  RotateCcw,
  Sparkles,
  Trash2,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { toneOptions, type ToneOption } from "@/lib/tones";
import { cn } from "@/lib/utils";

import { toneBadgeStyles } from "../constants";
import type { Task } from "../types";

type TaskLogCardProps = {
  activeTasks: Task[];
  completedTasks: Task[];
  hasTasks: boolean;
  hasActiveTasks: boolean;
  hasCompletedTasks: boolean;
  activeTaskIds: string[];
  taskTab: "active" | "completed";
  onTabChange: (tab: "active" | "completed") => void;
  onClearAll: () => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (taskId: string) => void;
  onToggleCompletion: (taskId: string) => void;
  onReorderActive: (order: string[]) => void;
};

export function TaskLogCard({
  activeTasks,
  completedTasks,
  hasTasks,
  hasActiveTasks,
  hasCompletedTasks,
  activeTaskIds,
  taskTab,
  onTabChange,
  onClearAll,
  onEditTask,
  onDeleteTask,
  onToggleCompletion,
  onReorderActive,
}: TaskLogCardProps) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 28 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.18 }}
    >
      <Card>
        <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.32em] text-slate-400">
              <ListChecks className="h-3.5 w-3.5 text-emerald-500" />
              Task Log
            </div>
            <CardTitle>Keep the momentum</CardTitle>
            <CardDescription>
              Mark chores as done when you wrap them up, or prune whatever no
              longer sparks motivation.
            </CardDescription>
          </div>
          {hasTasks ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onClearAll}
              className="gap-2 text-slate-500 hover:bg-slate-100 hover:text-slate-700"
            >
              <Trash2 className="h-4 w-4" />
              Clear all
            </Button>
          ) : null}
        </CardHeader>
        <CardContent className="gap-6">
          {hasTasks ? (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex items-center gap-1 rounded-full bg-slate-100/70 p-1 text-sm font-medium text-slate-500">
                <button
                  type="button"
                  onClick={() => onTabChange("active")}
                  className={cn(
                    "rounded-full px-4 py-2 transition focus-visible:outline focus-visible:outline-offset-2 focus-visible:outline-emerald-500",
                    taskTab === "active"
                      ? "bg-white text-emerald-700 shadow"
                      : "text-slate-500 hover:text-emerald-600"
                  )}
                >
                  Active ({activeTasks.length})
                </button>
                <button
                  type="button"
                  onClick={() => onTabChange("completed")}
                  className={cn(
                    "rounded-full px-4 py-2 transition focus-visible:outline focus-visible:outline-offset-2 focus-visible:outline-emerald-500",
                    taskTab === "completed"
                      ? "bg-white text-emerald-700 shadow"
                      : "text-slate-500 hover:text-emerald-600"
                  )}
                >
                  Completed ({completedTasks.length})
                </button>
              </div>
              <span className="text-xs text-slate-400">
                Drag and drop to prioritize what&apos;s next.
              </span>
            </div>
          ) : null}

          {renderTaskContent({
            taskTab,
            hasTasks,
            hasActiveTasks,
            hasCompletedTasks,
            activeTasks,
            completedTasks,
            activeTaskIds,
            onReorderActive,
            onEditTask,
            onDeleteTask,
            onToggleCompletion,
          })}
        </CardContent>
      </Card>
    </motion.section>
  );
}

type TaskContentProps = {
  taskTab: "active" | "completed";
  hasTasks: boolean;
  hasActiveTasks: boolean;
  hasCompletedTasks: boolean;
  activeTasks: Task[];
  completedTasks: Task[];
  activeTaskIds: string[];
  onReorderActive: (order: string[]) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (taskId: string) => void;
  onToggleCompletion: (taskId: string) => void;
};

function renderTaskContent({
  taskTab,
  hasTasks,
  hasActiveTasks,
  hasCompletedTasks,
  activeTasks,
  completedTasks,
  activeTaskIds,
  onReorderActive,
  onEditTask,
  onDeleteTask,
  onToggleCompletion,
}: TaskContentProps) {
  if (!hasTasks) {
    return (
      <motion.div
        initial={{ opacity: 0.7 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
        className="rounded-2xl border border-dashed border-slate-300 bg-white/70 px-6 py-12 text-center text-sm text-slate-500"
      >
        No tasks yet. Either you finished everything or you&apos;re still
        strategizing the perfect moment to start.
      </motion.div>
    );
  }

  if (taskTab === "active") {
    if (!hasActiveTasks) {
      return (
        <motion.div
          initial={{ opacity: 0.7 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.2 }}
          className="rounded-2xl border border-dashed border-slate-300 bg-white/70 px-6 py-12 text-center text-sm text-slate-500"
        >
          Everything&apos;s checked off! Peek at the completed tab for your
          victories.
        </motion.div>
      );
    }

    return (
      <Reorder.Group
        axis="y"
        values={activeTaskIds}
        onReorder={onReorderActive}
        className="flex flex-col gap-4"
      >
        <AnimatePresence initial={false}>
          {activeTasks.map((task) => (
            <ActiveTaskItem
              key={task.id}
              task={task}
              onEditTask={onEditTask}
              onDeleteTask={onDeleteTask}
              onToggleCompletion={onToggleCompletion}
            />
          ))}
        </AnimatePresence>
      </Reorder.Group>
    );
  }

  if (!hasCompletedTasks) {
    return (
      <motion.div
        initial={{ opacity: 0.7 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.2 }}
        className="rounded-2xl border border-dashed border-slate-300 bg-white/70 px-6 py-12 text-center text-sm text-slate-500"
      >
        Nothing has graduated yet. Knock a task off the active list to celebrate
        here.
      </motion.div>
    );
  }

  return (
    <motion.ul className="flex flex-col gap-3">
      <AnimatePresence initial={false}>
        {completedTasks.map((task) => (
          <CompletedTaskItem
            key={task.id}
            task={task}
            onDeleteTask={onDeleteTask}
            onToggleCompletion={onToggleCompletion}
          />
        ))}
      </AnimatePresence>
    </motion.ul>
  );
}

type ActiveTaskItemProps = {
  task: Task;
  onEditTask: (task: Task) => void;
  onDeleteTask: (taskId: string) => void;
  onToggleCompletion: (taskId: string) => void;
};

function ActiveTaskItem({
  task,
  onEditTask,
  onDeleteTask,
  onToggleCompletion,
}: ActiveTaskItemProps) {
  const toneMeta = toneOptions.find((option) => option.value === task.tone) as
    | ToneOption
    | undefined;

  return (
    <Reorder.Item
      value={task.id}
      className="group cursor-grab rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:border-emerald-200/80 hover:shadow-md active:cursor-grabbing"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-1 flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge
              variant="subtle"
              className="gap-1 text-xs font-semibold uppercase tracking-wide bg-slate-900/5 text-slate-600"
            >
              {task.isGenerating ? (
                <>
                  <Sparkles className="h-3.5 w-3.5" />
                  Rewriting
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  In progress
                </>
              )}
            </Badge>
            {toneMeta ? (
              <Badge
                variant="subtle"
                className={cn(
                  "text-xs font-semibold uppercase tracking-wide",
                  toneBadgeStyles[toneMeta.value]
                )}
              >
                {toneMeta.label}
              </Badge>
            ) : null}
          </div>
          <div className="space-y-1.5">
            {task.isGenerating ? (
              <div className="relative overflow-hidden rounded-xl border border-emerald-200/70 bg-emerald-50/70 px-4 py-3 text-sm font-medium text-emerald-700">
                <motion.div
                  className="pointer-events-none absolute inset-0 bg-linear-to-r from-transparent via-white/80 to-transparent"
                  initial={{ x: "-100%" }}
                  animate={{ x: ["-100%", "100%"] }}
                  transition={{
                    duration: 1.2,
                    repeat: Infinity,
                    ease: "linear",
                  }}
                />
                <span className="relative z-10 flex items-center gap-2">
                  <Sparkles className="h-4 w-4" />
                  Polishing your task...
                </span>
              </div>
            ) : (
              <>
                <p className="text-lg font-semibold text-slate-900">
                  {task.rewritten}
                </p>
                <p className="text-sm text-slate-600">
                  original: {task.original}
                </p>
              </>
            )}
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Clock3 className="h-3.5 w-3.5" />
            Added {formatTime(task.createdAt)}
          </div>
        </div>
        <div className="flex items-center justify-end gap-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => onToggleCompletion(task.id)}
            disabled={task.isGenerating}
            className="gap-1.5 text-emerald-600 hover:text-emerald-700 disabled:text-slate-300"
          >
            <CheckCircle2 className="h-4 w-4" />
            Mark done
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => onEditTask(task)}
            className="gap-1.5 text-slate-400 hover:text-emerald-600"
          >
            <PencilLine className="h-4 w-4" />
            Edit
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => onDeleteTask(task.id)}
            className="gap-1.5 text-slate-400 hover:text-rose-500"
          >
            <Trash2 className="h-4 w-4" />
            Delete
          </Button>
          <span className="hidden text-slate-300 sm:block">
            <GripVertical className="h-5 w-5" />
          </span>
        </div>
      </div>
    </Reorder.Item>
  );
}

type CompletedTaskItemProps = {
  task: Task;
  onDeleteTask: (taskId: string) => void;
  onToggleCompletion: (taskId: string) => void;
};

function CompletedTaskItem({
  task,
  onDeleteTask,
  onToggleCompletion,
}: CompletedTaskItemProps) {
  const toneMeta = toneOptions.find((option) => option.value === task.tone) as
    | ToneOption
    | undefined;

  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.18 }}
      className="rounded-2xl border border-slate-200 bg-white/80 p-5 shadow-sm"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-1 flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge
              variant="subtle"
              className="gap-1 text-xs font-semibold uppercase tracking-wide bg-emerald-500/15 text-emerald-700"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              Completed
            </Badge>
            {toneMeta ? (
              <Badge
                variant="subtle"
                className={cn(
                  "text-xs font-semibold uppercase tracking-wide",
                  toneBadgeStyles[toneMeta.value]
                )}
              >
                {toneMeta.label}
              </Badge>
            ) : null}
          </div>
          <div className="space-y-1">
            <p className="text-base font-semibold text-slate-700 line-through decoration-slate-500">
              {task.rewritten}
            </p>
            <p className="text-sm text-slate-600 line-through">
              original: {task.original}
            </p>
          </div>
          <p className="text-xs text-slate-400">
            Wrapped at {formatTime(task.createdAt)}
          </p>
        </div>
        <div className="flex items-center gap-2 self-start">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => onToggleCompletion(task.id)}
            className="gap-1.5 text-slate-400 hover:text-emerald-600"
          >
            <RotateCcw className="h-4 w-4" />
            Restore
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => onDeleteTask(task.id)}
            className="gap-1.5 text-slate-400 hover:text-rose-500"
          >
            <Trash2 className="h-4 w-4" />
            Delete
          </Button>
        </div>
      </div>
    </motion.li>
  );
}

function formatTime(timestamp: number) {
  return new Date(timestamp).toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit",
  });
}
