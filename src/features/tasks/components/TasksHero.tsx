'use client';

import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';

import { Badge } from '@/components/ui/badge';

export function TasksHero() {
  return (
    <motion.header
      className="relative overflow-hidden rounded-3xl border border-white/60 bg-white/85 p-8 shadow-2xl shadow-slate-200/50 backdrop-blur"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
    >
      <div className="pointer-events-none absolute inset-0 bg-linear-to-br from-sky-100/40 via-transparent to-emerald-100/40" />
      <div className="relative flex flex-col gap-5">
        <Badge
          variant="subtle"
          className="w-fit gap-2 bg-slate-900/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.3em] text-slate-600"
        >
          <Sparkles className="h-3.5 w-3.5 text-emerald-500" />
          <span className="shimmer-text">Productivity, but playful</span>
        </Badge>
        <h1 className="max-w-2xl text-4xl font-semibold leading-tight text-slate-900 drop-shadow-sm sm:text-5xl">
          Turn ordinary chores into quests worth finishing.
        </h1>
        <p className="max-w-2xl text-base text-slate-600 sm:text-lg">
          Drop a task, choose the energy, and watch the AI remix your to-dos
          into something that nudges you forward instead of putting you to
          sleep.
        </p>
      </div>
    </motion.header>
  );
}

