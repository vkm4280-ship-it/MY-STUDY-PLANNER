import { useEffect, useRef } from 'react';
import { Trash2 } from 'lucide-react';
import { ExamItem, StudyTask } from '../types/planner';
import { formatDateDDMMYYYY, formatTime12Hour } from '../utils/planner';

export type DeleteConfirmTarget =
  | { kind: 'task'; task: StudyTask }
  | { kind: 'exam'; exam: ExamItem }
  | null;

interface ConfirmDeleteModalProps {
  target: DeleteConfirmTarget;
  onCancel: () => void;
  onConfirm: () => void;
}

/**
 * Accessible confirmation dialog shown before deleting a study task or exam.
 */
export function ConfirmDeleteModal({
  target,
  onCancel,
  onConfirm,
}: ConfirmDeleteModalProps) {
  const cancelButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!target) return;

    cancelButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCancel();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [target, onCancel]);

  if (!target) return null;

  const isTask = target.kind === 'task';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-delete-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-[1px]"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-md bg-white border border-slate-200 rounded-xl p-6 shadow-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
            <Trash2 className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h3
              id="confirm-delete-modal-title"
              className="text-base font-semibold text-slate-900"
            >
              {isTask ? 'Delete this study task?' : 'Remove this exam?'}
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              {isTask
                ? 'This will permanently remove the study task from your planner.'
                : 'This will remove the exam from your countdown list.'}
            </p>
          </div>
        </div>

        <div className="mt-4 px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg">
          <p className="text-sm font-medium text-slate-900 truncate">
            {isTask ? target.task.title : target.exam.subject}
          </p>
          <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-slate-500">
            {isTask && (
              <>
                <span>{target.task.subject}</span>
                <span aria-hidden="true">·</span>
              </>
            )}
            <span className="font-mono tabular-nums">
              {formatDateDDMMYYYY(
                isTask ? target.task.date : target.exam.date
              )}
            </span>
            {isTask && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  {formatTime12Hour(target.task.startTime)} –{' '}
                  {formatTime12Hour(target.task.endTime)}
                </span>
              </>
            )}
          </div>
        </div>

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            ref={cancelButtonRef}
            type="button"
            onClick={onCancel}
            className="min-h-[42px] px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-500"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="min-h-[42px] px-4 py-2 text-sm font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-rose-600"
          >
            {isTask ? 'Delete Task' : 'Remove Exam'}
          </button>
        </div>
      </div>
    </div>
  );
}
