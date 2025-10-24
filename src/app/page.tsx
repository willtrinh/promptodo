"use client";

import Image from "next/image";
import { FormEvent, useCallback, useMemo, useState } from "react";

import {
  EditTaskDialog,
  TaskComposerCard,
  TaskLogCard,
  TasksHero,
} from "@/features/tasks/components";
import { DEFAULT_TONE } from "@/features/tasks/constants";
import { useTaskManager } from "@/features/tasks/hooks/useTaskManager";
import type { RewriteSource, Task } from "@/features/tasks/types";
import { createTaskId } from "@/features/tasks/utils";
import { fallbackRewrite, toneOptions, type ToneValue } from "@/lib/tones";

type TaskTab = "active" | "completed";

export default function Home() {
  const {
    tasks,
    setTasks,
    activeTasks,
    completedTasks,
    hasTasks,
    hasActiveTasks,
    hasCompletedTasks,
    activeTaskIds,
  } = useTaskManager();

  const [tone, setTone] = useState<ToneValue>(DEFAULT_TONE);
  const [newTask, setNewTask] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [taskTab, setTaskTab] = useState<TaskTab>("active");

  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editTaskId, setEditTaskId] = useState<string | null>(null);
  const [editOriginal, setEditOriginal] = useState("");
  const [editRewritten, setEditRewritten] = useState("");
  const [editTone, setEditTone] = useState<ToneValue>(DEFAULT_TONE);
  const [editError, setEditError] = useState("");
  const [isUpdatingEdit, setIsUpdatingEdit] = useState(false);

  const activeToneOption = useMemo(
    () => toneOptions.find((option) => option.value === tone),
    [tone]
  );

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");

    const trimmed = newTask.trim();
    if (!trimmed) {
      setErrorMessage("Give me something to rewrite first.");
      return;
    }

    setIsSubmitting(true);

    const placeholderId = createTaskId();
    const createdAt = Date.now();
    const fallbackText = fallbackRewrite(trimmed, tone);

    const optimisticTask: Task = {
      id: placeholderId,
      original: trimmed,
      rewritten: "",
      tone,
      completed: false,
      createdAt,
      rewriteSource: "openai",
      isGenerating: true,
    };

    setTasks((previous) => [optimisticTask, ...previous]);
    setNewTask("");
    setTaskTab("active");

    try {
      let rewritten = fallbackText;
      let source: RewriteSource = "fallback";

      const response = await fetch("/api/rewrite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ task: trimmed, tone }),
      });

      if (!response.ok) {
        throw new Error("Rewrite request failed");
      }

      const result = (await response.json()) as {
        rewrittenText?: string;
        source?: RewriteSource;
      };

      if (!result.rewrittenText) {
        throw new Error("Rewrite request returned no text");
      }

      rewritten = result.rewrittenText.trim();
      source = result.source ?? "fallback";

      setTasks((previous) =>
        previous.map((task) =>
          task.id === placeholderId
            ? {
                ...task,
                rewritten,
                rewriteSource: source,
                isGenerating: false,
              }
            : task
        )
      );
    } catch (error) {
      console.error(error);
      setTasks((previous) =>
        previous.map((task) =>
          task.id === placeholderId
            ? {
                ...task,
                rewritten: fallbackText,
                rewriteSource: "fallback",
                isGenerating: false,
              }
            : task
        )
      );
      setErrorMessage(
        "The AI is procrastinating. Using the backup rewrite for now."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleOpenEdit(task: Task) {
    setEditTaskId(task.id);
    setEditOriginal(task.original);
    setEditRewritten(task.rewritten);
    setEditTone(task.tone);
    setEditError("");
    setIsEditOpen(true);
  }

  function handleCloseEdit() {
    setIsEditOpen(false);
    setEditTaskId(null);
    setEditOriginal("");
    setEditRewritten("");
    setEditTone(DEFAULT_TONE);
    setEditError("");
    setIsUpdatingEdit(false);
  }

  async function handleEditSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editTaskId) return;

    const trimmedOriginal = editOriginal.trim();
    if (!trimmedOriginal) {
      setEditError("Give the original task a bit more detail before saving.");
      return;
    }

    const taskToUpdate = tasks.find((task) => task.id === editTaskId);
    if (!taskToUpdate) {
      setEditError("We couldn't find that task anymore.");
      return;
    }

    setIsUpdatingEdit(true);

    setTasks((previous) =>
      previous.map((task) =>
        task.id === editTaskId ? { ...task, isGenerating: true } : task
      )
    );

    try {
      let rewritten = fallbackRewrite(trimmedOriginal, editTone);
      let source: RewriteSource = "fallback";

      const response = await fetch("/api/rewrite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          task: trimmedOriginal,
          tone: editTone,
        }),
      });

      if (response.ok) {
        const result = (await response.json()) as {
          rewrittenText?: string;
          source?: RewriteSource;
        };

        if (result.rewrittenText) {
          rewritten = result.rewrittenText.trim();
          source = result.source ?? "fallback";
        }
      }

      setEditRewritten(rewritten);

      setTasks((previous) =>
        previous.map((task) =>
          task.id === editTaskId
            ? {
                ...task,
                original: trimmedOriginal,
                rewritten,
                rewriteSource: source,
                tone: editTone,
                isGenerating: false,
              }
            : task
        )
      );

      handleCloseEdit();
    } catch (error) {
      console.error("Failed to refresh rewrite", error);
      setTasks((previous) =>
        previous.map((task) =>
          task.id === editTaskId ? { ...task, isGenerating: false } : task
        )
      );
      setEditError(
        "Something glitched while refreshing the rewrite. Try again in a moment."
      );
    } finally {
      setIsUpdatingEdit(false);
    }
  }

  function toggleTaskCompletion(taskId: string) {
    const targetTask = tasks.find((task) => task.id === taskId);
    if (!targetTask || targetTask.isGenerating) {
      return;
    }

    const nextCompleted = !targetTask.completed;

    setTasks((previous) =>
      previous.map((task) =>
        task.id === taskId
          ? { ...task, completed: nextCompleted, isGenerating: false }
          : task
      )
    );

    if (!nextCompleted) {
      setTaskTab("active");
      return;
    }

    const nextActiveCount = activeTasks.length - 1;
    const nextCompletedCount = completedTasks.length + 1;

    if (
      taskTab === "active" &&
      nextActiveCount === 0 &&
      nextCompletedCount > 0
    ) {
      setTaskTab("completed");
    }
  }

  function deleteTask(taskId: string) {
    const targetTask = tasks.find((task) => task.id === taskId);
    if (!targetTask) return;

    const wasActive = !targetTask.completed;

    setTasks((previous) => previous.filter((task) => task.id !== taskId));

    if (taskTab === "active" && wasActive) {
      const nextActiveCount = activeTasks.length - 1;
      const nextCompletedCount = completedTasks.length;
      if (nextActiveCount === 0 && nextCompletedCount > 0) {
        setTaskTab("completed");
      }
    }
  }

  function clearAllTasks() {
    setTasks([]);
    setTaskTab("active");
  }

  const handleActiveReorder = useCallback(
    (newOrder: string[]) => {
      setTasks((previous) => {
        const previousActive = previous.filter((task) => !task.completed);
        const activeLookup = new Map(
          previousActive.map((task) => [task.id, task])
        );
        const reorderedActive: Task[] = [];
        for (const taskId of newOrder) {
          const found = activeLookup.get(taskId);
          if (found) {
            reorderedActive.push(found);
          }
        }
        const completed = previous.filter((task) => task.completed);
        return [...reorderedActive, ...completed];
      });
    },
    [setTasks]
  );

  return (
    <div className="min-h-screen pb-10 pt-14 text-slate-900">
      <main className="mx-auto flex w-full max-w-5xl flex-col gap-12 px-6 sm:px-10">
        <TasksHero />
        <TaskComposerCard
          tone={tone}
          activeTone={activeToneOption}
          newTask={newTask}
          isSubmitting={isSubmitting}
          errorMessage={errorMessage}
          onToneChange={setTone}
          onTaskChange={setNewTask}
          onSubmit={handleSubmit}
        />
        <TaskLogCard
          activeTasks={activeTasks}
          completedTasks={completedTasks}
          hasTasks={hasTasks}
          hasActiveTasks={hasActiveTasks}
          hasCompletedTasks={hasCompletedTasks}
          activeTaskIds={activeTaskIds}
          taskTab={taskTab}
          onTabChange={setTaskTab}
          onClearAll={clearAllTasks}
          onEditTask={handleOpenEdit}
          onDeleteTask={deleteTask}
          onToggleCompletion={toggleTaskCompletion}
          onReorderActive={handleActiveReorder}
        />
      </main>
      <footer className="mx-auto mt-12 flex w-full max-w-5xl items-center justify-center gap-3 px-6 text-sm text-slate-500 sm:px-10">
        <Image
          unoptimized
          src="/emoji/love-letter.png"
          alt="Love letter emoji"
          width={40}
          height={40}
        />
        <p className="text-center">
          <a
            href="https://github.com/willtrinh"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-slate-800 underline-offset-4 hover:underline"
          >
            will made this.
          </a>
        </p>
      </footer>
      <EditTaskDialog
        isOpen={isEditOpen}
        editOriginal={editOriginal}
        editRewritten={editRewritten}
        editTone={editTone}
        editError={editError}
        isUpdatingEdit={isUpdatingEdit}
        onOriginalChange={(value) => {
          setEditOriginal(value);
          setEditError("");
        }}
        onToneChange={setEditTone}
        onSubmit={handleEditSubmit}
        onCancel={handleCloseEdit}
      />
    </div>
  );
}
