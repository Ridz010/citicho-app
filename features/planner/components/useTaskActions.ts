"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import type { Language } from "@/lib/preferences";
import { deleteDeadline, restoreDeadline, setTaskStatus } from "../actions";
import { formatHours, plannerContent } from "../content";
import type { TaskStatus } from "../domain/tasks";
import type { StoredDeadline } from "../server/repository";
import { taskContent } from "../task-content";

/**
 * Status changes and deletion for one task, shared by the board, the list
 * and the task page. Both confirm with a toast that offers an undo.
 */
export function useMoveTask(task: StoredDeadline, language: Language) {
  const content = plannerContent[language];
  const tasks = taskContent[language];
  const [pending, startTransition] = useTransition();

  function move(status: TaskStatus) {
    startTransition(async () => {
      const result = await setTaskStatus({ deadlineId: task.id, status });
      if (!result.ok || !result.data) {
        toast.error(content.errors[result.ok ? "save_failed" : result.code] ?? content.errors.save_failed);
        return;
      }
      const { previous, filledMinutes } = result.data;
      if (previous === status) return;
      const message =
        filledMinutes > 0
          ? tasks.move.finished(task.title, formatHours(filledMinutes, language))
          : tasks.move.moved(task.title, tasks.columns[status].title);
      toast.success(message, {
        action: {
          label: content.today.undo,
          onClick: async () => {
            // Undo also takes back the minutes the finish recorded.
            const undone = await setTaskStatus({ deadlineId: task.id, status: previous, takeBackMinutes: filledMinutes });
            if (!undone.ok) toast.error(content.errors[undone.code] ?? content.errors.save_failed);
          },
        },
      });
    });
  }

  return { move, pending };
}

export function useRemoveTask(task: StoredDeadline, language: Language, onRemoved?: () => void) {
  const content = plannerContent[language];
  const [pending, startTransition] = useTransition();

  function remove() {
    startTransition(async () => {
      const result = await deleteDeadline({ id: task.id });
      if (!result.ok || !result.data) {
        toast.error(content.errors[result.ok ? "save_failed" : result.code] ?? content.errors.save_failed);
        return;
      }
      const removed = result.data;
      onRemoved?.();
      toast.success(content.deadlines.removed(task.title), {
        action: {
          label: content.today.undo,
          onClick: async () => {
            const restored = await restoreDeadline(removed);
            if (restored.ok) toast.success(content.deadlines.restored);
            else toast.error(content.errors[restored.code] ?? content.errors.save_failed);
          },
        },
      });
    });
  }

  return { remove, pending };
}
