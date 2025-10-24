'use client';

import Image from 'next/image';
import { FormEvent, useMemo, useState } from 'react';

import { motion } from 'framer-motion';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { toneOptions, type ToneOption, type ToneValue } from '@/lib/tones';

type EditTaskDialogProps = {
  isOpen: boolean;
  editOriginal: string;
  editRewritten: string;
  editTone: ToneValue;
  editError: string;
  isUpdatingEdit: boolean;
  onOriginalChange: (value: string) => void;
  onToneChange: (tone: ToneValue) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onCancel: () => void;
};

export function EditTaskDialog({
  isOpen,
  editOriginal,
  editRewritten,
  editTone,
  editError,
  isUpdatingEdit,
  onOriginalChange,
  onToneChange,
  onSubmit,
  onCancel,
}: EditTaskDialogProps) {
  const [isToneMenuOpen, setIsToneMenuOpen] = useState(false);

  const toneOption = useMemo<ToneOption | undefined>(
    () => toneOptions.find((option) => option.value === editTone),
    [editTone],
  );

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) {
          setIsToneMenuOpen(false);
          onCancel();
        }
      }}
    >
      <DialogContent>
        <DialogTitle>Edit task</DialogTitle>
        <DialogDescription>
          Adjust the original task and we&apos;ll refresh the rewrite to match
          your chosen tone.
        </DialogDescription>
        <form className="flex flex-col gap-4 pt-2" onSubmit={onSubmit}>
          <div className="flex flex-col gap-2">
            <label
              htmlFor="edit-original"
              className="text-sm font-medium text-slate-600"
            >
              Original task
            </label>
            <Textarea
              id="edit-original"
              value={editOriginal}
              onChange={(event) => onOriginalChange(event.target.value)}
              placeholder="Update the original task..."
            />
          </div>
          <div className="flex flex-col gap-2">
            <span
              id="edit-tone-label"
              className="text-sm font-medium text-slate-600"
            >
              Tone
            </span>
            <Select
              value={editTone}
              open={isOpen && isToneMenuOpen}
              onOpenChange={setIsToneMenuOpen}
              onValueChange={(value) => onToneChange(value as ToneValue)}
            >
              <SelectTrigger
                className="min-h-13"
                aria-labelledby="edit-tone-label edit-tone-helper"
              >
                <motion.div
                  initial={false}
                  animate={
                    isToneMenuOpen ? { scale: 1.02, y: -1 } : { scale: 1, y: 0 }
                  }
                  transition={{ type: 'spring', stiffness: 320, damping: 26 }}
                  className="flex flex-1 items-center gap-3 text-left"
                >
                  {toneOption ? (
                    <motion.span
                      initial={false}
                      animate={
                        isToneMenuOpen
                          ? { rotate: -6, scale: 1.05 }
                          : { rotate: 0, scale: 1 }
                      }
                      transition={{
                        type: 'spring',
                        stiffness: 260,
                        damping: 18,
                      }}
                      className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-lg"
                    >
                      <Image
                        src={toneOption.emojiImage}
                        alt={toneOption.emojiAlt}
                        width={40}
                        height={40}
                        className="h-9 w-9"
                      />
                    </motion.span>
                  ) : (
                    <motion.span
                      initial={false}
                      animate={
                        isToneMenuOpen
                          ? { rotate: -6, scale: 1.05 }
                          : { rotate: 0, scale: 1 }
                      }
                      transition={{
                        type: 'spring',
                        stiffness: 260,
                        damping: 18,
                      }}
                      className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-sm font-semibold text-slate-500"
                    >
                      --
                    </motion.span>
                  )}
                  <div className="flex flex-col leading-tight">
                    <SelectValue
                      placeholder="Choose a tone"
                      className="text-sm font-semibold text-slate-700 data-placeholder:text-slate-400"
                    />
                    <span id="edit-tone-helper" className="text-xs text-slate-400">
                      {toneOption
                        ? toneOption.description
                        : 'Pick the vibe for this rewrite.'}
                    </span>
                  </div>
                </motion.div>
              </SelectTrigger>
              <SelectContent align="start" className="min-w-[18rem]">
                {toneOptions.map((option) => (
                  <SelectItem
                    key={option.value}
                    value={option.value}
                    description={option.description}
                  >
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-col gap-2">
            <span className="text-sm font-medium text-slate-600">
              Latest rewrite
            </span>
            <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
              {editRewritten || "We'll refresh this once you save."}
            </div>
            <p className="text-xs text-slate-400">
              The rewrite regenerates automatically when you save changes.
            </p>
          </div>
          {editError ? (
            <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-2 text-sm text-amber-700">
              {editError}
            </p>
          ) : null}
          <div className="flex justify-end gap-3 pt-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                setIsToneMenuOpen(false);
                onCancel();
              }}
              disabled={isUpdatingEdit}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isUpdatingEdit}>
              {isUpdatingEdit ? 'Refreshing...' : 'Save changes'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
