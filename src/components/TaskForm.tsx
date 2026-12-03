import React from 'react';
import { AlertCircle, Check, Plus, X } from 'lucide-react';
import {
  SUGGESTED_SUBJECTS,
  TASK_PRIORITIES,
  TaskFormErrors,
  TaskFormValues,
  TaskPriority,
} from '../types/planner';
import {
  calculateDurationMinutes,
  formatDateDDMMYYYY,
  formatStudyHours,
} from '../utils/planner';

interface TaskFormProps {
  values: TaskFormValues;
  errors: TaskFormErrors;
  isEditing: boolean;
  titleInputRef: React.RefObject<HTMLInputElement | null>;
  onFieldChange: <K extends keyof TaskFormValues>(
    field: K,
    value: TaskFormValues[K]
  ) => void;
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
  onCancelEdit: () => void;
}

/**
 * Controlled form for creating and editing study tasks with time and field validation.
 */
export function TaskForm({
  values,
  errors,
  isEditing,
  titleInputRef,
  onFieldChange,
  onSubmit,
  onCancelEdit,
}: TaskFormProps) {
  const durationMinutes = calculateDurationMinutes(
    values.startTime,
    values.endTime
  );

  return (
    <section
      aria-labelledby="task-form-heading"
      className={`bg-white rounded-xl border p-5 sm:p-6 transition-colors duration-150 ${
        isEditing
          ? 'border-blue-600 ring-1 ring-blue-600/15'
          : 'border-slate-200'
      }`}
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-200">
        <div>
          <h2
            id="task-form-heading"
            className="text-lg font-semibold text-slate-900"
          >
            {isEditing ? 'Edit Study Task' : 'Add Study Task'}
          </h2>
          <p className="mt-0.5 text-sm text-slate-500">
            {isEditing
              ? 'Modify your study block details and save changes.'
              : 'Schedule a focused study session with subject and timing.'}
          </p>
        </div>

        {isEditing && (
          <button
            type="button"
            onClick={onCancelEdit}
            aria-label="Cancel editing task"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Cancel</span>
          </button>
        )}
      </div>

      <form onSubmit={onSubmit} noValidate className="mt-5 space-y-4">
        {/* Title */}
        <div>
          <label
            htmlFor="task-title"
            className="block text-sm font-medium text-slate-700"
          >
            Task Title <span className="text-rose-600" aria-hidden="true">*</span>
          </label>
          <input
            ref={titleInputRef}
            id="task-title"
            name="title"
            type="text"
            value={values.title}
            onChange={(e) => onFieldChange('title', e.target.value)}
            placeholder="e.g., Revise Binary Trees & Solve 10 PYQs"
            maxLength={100}
            aria-required="true"
            aria-invalid={Boolean(errors.title)}
            aria-describedby={errors.title ? 'task-title-error' : undefined}
            className={`mt-1.5 w-full min-h-[42px] px-3.5 py-2 text-sm text-slate-900 bg-white border rounded-lg placeholder:text-slate-400 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
              errors.title
                ? 'border-rose-500 focus-visible:ring-rose-500'
                : 'border-slate-300 hover:border-slate-400'
            }`}
          />
          {errors.title && (
            <p
              id="task-title-error"
              role="alert"
              className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-rose-600"
            >
              <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.title}</span>
            </p>
          )}
        </div>

        {/* Subject & Priority */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="task-subject"
              className="block text-sm font-medium text-slate-700"
            >
              Subject
            </label>
            <input
              id="task-subject"
              name="subject"
              type="text"
              list="task-subject-suggestions"
              value={values.subject}
              onChange={(e) => onFieldChange('subject', e.target.value)}
              placeholder="e.g., Data Structures"
              maxLength={50}
              className="mt-1.5 w-full min-h-[42px] px-3.5 py-2 text-sm text-slate-900 bg-white border border-slate-300 hover:border-slate-400 rounded-lg placeholder:text-slate-400 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            />
            <datalist id="task-subject-suggestions">
              {SUGGESTED_SUBJECTS.map((subj) => (
                <option key={subj} value={subj} />
              ))}
            </datalist>
          </div>

          <div>
            <label
              htmlFor="task-priority"
              className="block text-sm font-medium text-slate-700"
            >
              Priority
            </label>
            <select
              id="task-priority"
              name="priority"
              value={values.priority}
              onChange={(e) =>
                onFieldChange('priority', e.target.value as TaskPriority)
              }
              className="mt-1.5 w-full min-h-[42px] px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 hover:border-slate-400 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              {TASK_PRIORITIES.map((priority) => (
                <option key={priority} value={priority}>
                  {priority}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Date (IST) */}
        <div>
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="task-date"
              className="block text-sm font-medium text-slate-700"
            >
              Date (IST){' '}
              <span className="text-rose-600" aria-hidden="true">
                *
              </span>
            </label>
            {values.date && (
              <span className="text-xs font-mono tabular-nums text-slate-400">
                {formatDateDDMMYYYY(values.date)}
              </span>
            )}
          </div>
          <input
            id="task-date"
            name="date"
            type="date"
            value={values.date}
            onChange={(e) => onFieldChange('date', e.target.value)}
            aria-required="true"
            aria-invalid={Boolean(errors.date)}
            aria-describedby={errors.date ? 'task-date-error' : undefined}
            className={`mt-1.5 w-full min-h-[42px] px-3.5 py-2 text-sm font-mono tabular-nums text-slate-900 bg-white border rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
              errors.date
                ? 'border-rose-500 focus-visible:ring-rose-500'
                : 'border-slate-300 hover:border-slate-400'
            }`}
          />
          {errors.date && (
            <p
              id="task-date-error"
              role="alert"
              className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-rose-600"
            >
              <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.date}</span>
            </p>
          )}
        </div>

        {/* Start Time & End Time */}
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-medium text-slate-700">
              Time Slot (IST)
            </span>
            {durationMinutes > 0 && (
              <span className="text-xs font-mono tabular-nums text-slate-500">
                Duration: {formatStudyHours(durationMinutes)}
              </span>
            )}
          </div>

          <div className="mt-1.5 grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="task-start-time"
                className="block text-xs text-slate-500 mb-1"
              >
                Start Time
              </label>
              <input
                id="task-start-time"
                name="startTime"
                type="time"
                value={values.startTime}
                onChange={(e) => onFieldChange('startTime', e.target.value)}
                aria-invalid={Boolean(errors.startTime)}
                className={`w-full min-h-[42px] px-3 py-2 text-sm font-mono tabular-nums text-slate-900 bg-white border rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                  errors.startTime
                    ? 'border-rose-500 focus-visible:ring-rose-500'
                    : 'border-slate-300 hover:border-slate-400'
                }`}
              />
            </div>

            <div>
              <label
                htmlFor="task-end-time"
                className="block text-xs text-slate-500 mb-1"
              >
                End Time
              </label>
              <input
                id="task-end-time"
                name="endTime"
                type="time"
                value={values.endTime}
                onChange={(e) => onFieldChange('endTime', e.target.value)}
                aria-invalid={Boolean(errors.endTime)}
                className={`w-full min-h-[42px] px-3 py-2 text-sm font-mono tabular-nums text-slate-900 bg-white border rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                  errors.endTime
                    ? 'border-rose-500 focus-visible:ring-rose-500'
                    : 'border-slate-300 hover:border-slate-400'
                }`}
              />
            </div>
          </div>

          {(errors.startTime || errors.endTime) && (
            <p
              role="alert"
              className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-rose-600"
            >
              <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.endTime || errors.startTime}</span>
            </p>
          )}
        </div>

        {/* Optional Note */}
        <div>
          <label
            htmlFor="task-note"
            className="block text-sm font-medium text-slate-700"
          >
            Note <span className="font-normal text-slate-400">(optional)</span>
          </label>
          <textarea
            id="task-note"
            name="note"
            rows={2}
            value={values.note}
            onChange={(e) => onFieldChange('note', e.target.value)}
            placeholder="Chapter numbers, reference book, or assignment link..."
            maxLength={220}
            className="mt-1.5 w-full px-3.5 py-2 text-sm text-slate-900 bg-white border border-slate-300 hover:border-slate-400 rounded-lg placeholder:text-slate-400 resize-y transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          />
        </div>

        {/* Submit & Cancel */}
        <div className="pt-2 flex items-center gap-3">
          <button
            type="submit"
            className="flex-1 inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 active:bg-blue-900 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-blue-700"
          >
            {isEditing ? (
              <>
                <Check className="w-4 h-4" aria-hidden="true" />
                <span>Save Changes</span>
              </>
            ) : (
              <>
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>Add Study Task</span>
              </>
            )}
          </button>

          {isEditing && (
            <button
              type="button"
              onClick={onCancelEdit}
              className="inline-flex items-center justify-center min-h-[44px] px-4 py-2.5 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-slate-500"
            >
              Cancel
            </button>
          )}
        </div>
      </form>
    </section>
  );
}
