import React, { useMemo, useState } from 'react';
import { AlertCircle, CalendarClock, Plus, Trash2 } from 'lucide-react';
import { ExamFormErrors, ExamItem, SUGGESTED_SUBJECTS } from '../types/planner';
import { formatDateDDMMYYYY, getDayDifference } from '../utils/planner';

interface ExamCountdownProps {
  exams: ExamItem[];
  todayIST: string;
  onAddExam: (subject: string, date: string) => void;
  onRequestDeleteExam: (exam: ExamItem) => void;
}

/**
 * Exam Countdown widget allowing students to track upcoming exam dates
 * and days remaining in Indian Standard Time (IST).
 */
export function ExamCountdown({
  exams,
  todayIST,
  onAddExam,
  onRequestDeleteExam,
}: ExamCountdownProps) {
  const [subject, setSubject] = useState('');
  const [date, setDate] = useState('');
  const [errors, setErrors] = useState<ExamFormErrors>({});

  const sortedExams = useMemo(() => {
    return [...exams].sort((a, b) => {
      const dateDiff = a.date.localeCompare(b.date);
      if (dateDiff !== 0) return dateDiff;
      return a.createdAt - b.createdAt;
    });
  }, [exams]);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors: ExamFormErrors = {};

    if (!subject.trim()) {
      nextErrors.subject = 'Enter exam subject.';
    }
    if (!date.trim()) {
      nextErrors.date = 'Select exam date.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    onAddExam(subject.trim(), date);
    setSubject('');
    setDate('');
    setErrors({});
  };

  return (
    <section
      aria-labelledby="exam-countdown-heading"
      className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6"
    >
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200">
        <div>
          <h2
            id="exam-countdown-heading"
            className="text-base font-semibold text-slate-900"
          >
            Exam Countdown
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Track days left to upcoming college exams (IST).
          </p>
        </div>
        <CalendarClock className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
      </div>

      {/* Add Exam Inline Form */}
      <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-3">
        <div>
          <label
            htmlFor="exam-subject"
            className="block text-xs font-medium text-slate-700"
          >
            Exam Subject <span className="text-rose-600" aria-hidden="true">*</span>
          </label>
          <input
            id="exam-subject"
            type="text"
            list="exam-subject-suggestions"
            value={subject}
            onChange={(e) => {
              setSubject(e.target.value);
              if (errors.subject) setErrors((prev) => ({ ...prev, subject: undefined }));
            }}
            placeholder="e.g., Data Structures End-Sem"
            maxLength={60}
            aria-invalid={Boolean(errors.subject)}
            className={`mt-1 w-full min-h-[38px] px-3 py-1.5 text-sm text-slate-900 bg-white border rounded-lg placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
              errors.subject ? 'border-rose-500' : 'border-slate-300'
            }`}
          />
          <datalist id="exam-subject-suggestions">
            {SUGGESTED_SUBJECTS.map((item) => (
              <option key={item} value={item} />
            ))}
          </datalist>
          {errors.subject && (
            <p className="mt-1 flex items-center gap-1 text-xs font-medium text-rose-600">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.subject}</span>
            </p>
          )}
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-end">
          <div className="flex-1">
            <label
              htmlFor="exam-date"
              className="block text-xs font-medium text-slate-700"
            >
              Exam Date <span className="text-rose-600" aria-hidden="true">*</span>
            </label>
            <input
              id="exam-date"
              type="date"
              value={date}
              onChange={(e) => {
                setDate(e.target.value);
                if (errors.date) setErrors((prev) => ({ ...prev, date: undefined }));
              }}
              aria-invalid={Boolean(errors.date)}
              className={`mt-1 w-full min-h-[38px] px-3 py-1.5 text-sm font-mono tabular-nums text-slate-900 bg-white border rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                errors.date ? 'border-rose-500' : 'border-slate-300'
              }`}
            />
          </div>

          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 min-h-[38px] px-3.5 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-slate-900"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Add Exam</span>
          </button>
        </div>

        {errors.date && (
          <p className="flex items-center gap-1 text-xs font-medium text-rose-600">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{errors.date}</span>
          </p>
        )}
      </form>

      {/* Exam List */}
      <div className="mt-5">
        {sortedExams.length === 0 ? (
          <p className="py-4 text-center text-xs text-slate-500 border border-dashed border-slate-200 rounded-lg">
            No exams added yet. Add your exam dates above to see the countdown.
          </p>
        ) : (
          <ul className="divide-y divide-slate-200 border-t border-slate-200">
            {sortedExams.map((exam) => {
              const daysRemaining = getDayDifference(exam.date, todayIST);
              let countdownLabel: string;
              let countdownTone: string;

              if (daysRemaining === 0) {
                countdownLabel = 'Today';
                countdownTone = 'text-blue-700 font-semibold';
              } else if (daysRemaining === 1) {
                countdownLabel = '1 day left';
                countdownTone = 'text-rose-700 font-semibold';
              } else if (daysRemaining > 1) {
                countdownLabel = `${daysRemaining} days left`;
                countdownTone =
                  daysRemaining <= 7
                    ? 'text-rose-700 font-semibold'
                    : 'text-slate-800 font-semibold';
              } else if (daysRemaining === -1) {
                countdownLabel = '1 day ago';
                countdownTone = 'text-slate-400';
              } else {
                countdownLabel = `${Math.abs(daysRemaining)} days ago`;
                countdownTone = 'text-slate-400';
              }

              return (
                <li
                  key={exam.id}
                  className="py-3 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900 truncate">
                      {exam.subject}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500 font-mono tabular-nums">
                      {formatDateDDMMYYYY(exam.date)}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={`text-xs font-mono tabular-nums whitespace-nowrap ${countdownTone}`}
                    >
                      {countdownLabel}
                    </span>
                    <button
                      type="button"
                      onClick={() => onRequestDeleteExam(exam)}
                      aria-label={`Delete exam ${exam.subject}`}
                      className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
