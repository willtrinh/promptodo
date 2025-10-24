"use client";

import Image from "next/image";
import { FormEvent } from "react";

import { motion } from "framer-motion";
import { Wand2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { toneOptions, type ToneOption, type ToneValue } from "@/lib/tones";
import { cn } from "@/lib/utils";

import { LOADING_DOT_DELAYS } from "../constants";

type TaskComposerCardProps = {
  tone: ToneValue;
  activeTone?: ToneOption;
  newTask: string;
  isSubmitting: boolean;
  errorMessage?: string;
  onToneChange: (tone: ToneValue) => void;
  onTaskChange: (value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
};

export function TaskComposerCard({
  tone,
  activeTone,
  newTask,
  isSubmitting,
  errorMessage,
  onToneChange,
  onTaskChange,
  onSubmit,
}: TaskComposerCardProps) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.1 }}
    >
      <Card className="relative overflow-hidden">
        <CardHeader className="flex flex-row items-start justify-between gap-6">
          <div className="space-y-2">
            <CardTitle className="text-2xl">Rewrite your chores</CardTitle>
            <CardDescription>
              Pick the tone that matches your vibe today and craft a more
              motivating version before the procrastination kicks in.
            </CardDescription>
          </div>
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-600">
            <Wand2 className="h-6 w-6" />
          </span>
        </CardHeader>
        <CardContent className="gap-6">
          <div className="grid gap-3 sm:grid-cols-2">
            {toneOptions.map((option) => {
              const isActive = option.value === tone;

              return (
                <motion.button
                  key={option.value}
                  type="button"
                  onClick={() => onToneChange(option.value)}
                  className={cn(
                    "group relative flex h-full w-full items-center justify-start gap-4 rounded-2xl border-2 px-4 py-4 text-left font-medium transition-all sm:px-6 sm:py-5",
                    isActive
                      ? "border-transparent bg-emerald-500/15 text-emerald-900 shadow-lg shadow-emerald-200/60 ring-2 ring-emerald-300/60"
                      : "border-slate-200/80 bg-white/80 text-slate-600 hover:-translate-y-0.5 hover:border-emerald-200 hover:text-emerald-700"
                  )}
                  whileHover={{ y: -3 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <motion.span
                    className={cn(
                      "flex h-14 w-14 items-center justify-center rounded-2xl"
                    )}
                    initial={false}
                    animate={
                      isActive
                        ? { rotate: -12, scale: 1.15 }
                        : { rotate: 0, scale: 1 }
                    }
                    transition={{
                      type: "spring",
                      stiffness: 260,
                      damping: 18,
                    }}
                  >
                    <Image
                      unoptimized
                      src={option.emojiImage}
                      alt={option.emojiAlt}
                      width={65}
                      height={65}
                      className="h-12 w-12 drop-shadow-lg"
                      priority={isActive}
                    />
                  </motion.span>
                  <span className="flex flex-col items-start gap-1">
                    <span className="text-sm font-semibold">
                      {option.label}
                    </span>
                    <span className="text-xs text-slate-500">
                      {option.description}
                    </span>
                  </span>
                </motion.button>
              );
            })}
          </div>
          {activeTone && (
            <motion.div
              key={activeTone.value}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className="rounded-2xl border border-emerald-200/70 bg-emerald-50/80 px-4 py-3 text-sm text-emerald-700"
            >
              {activeTone.description}
            </motion.div>
          )}
          <form
            onSubmit={onSubmit}
            className="flex flex-col gap-3 sm:flex-row sm:items-center"
          >
            <label className="sr-only" htmlFor="task-input">
              New task
            </label>
            <Input
              id="task-input"
              type="text"
              value={newTask}
              onChange={(event) => onTaskChange(event.target.value)}
              placeholder="Fold laundry, send that email..."
              disabled={isSubmitting}
              className="flex-1"
            />
            <Button
              type="submit"
              size="lg"
              disabled={isSubmitting}
              className="sm:w-auto"
            >
              {isSubmitting ? (
                <span className="inline-flex items-center gap-2 font-semibold text-white">
                  <motion.span
                    animate={{ opacity: [0.7, 1, 0.7] }}
                    transition={{
                      duration: 1.1,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                  >
                    Rewriting
                  </motion.span>
                  <span className="flex gap-1">
                    {LOADING_DOT_DELAYS.map((delay) => (
                      <motion.span
                        key={`dot-${delay}`}
                        className="h-1.5 w-1.5 rounded-full bg-white/90"
                        animate={{
                          opacity: [0.3, 1, 0.3],
                          scale: [0.85, 1.1, 0.85],
                        }}
                        transition={{
                          duration: 0.9,
                          repeat: Infinity,
                          ease: "easeInOut",
                          delay,
                        }}
                      />
                    ))}
                  </span>
                </span>
              ) : (
                "Add to list"
              )}
            </Button>
          </form>
          {errorMessage && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className="flex flex-row items-center gap-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700"
            >
              <Image
                src="/emoji/robot.png"
                alt="upside-down emoji"
                width={48}
                height={48}
              />
              {errorMessage}
            </motion.div>
          )}
        </CardContent>
      </Card>
    </motion.section>
  );
}
