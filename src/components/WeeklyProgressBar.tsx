import {
  calculateDurationMinutes,
  formatDateDDMMYYYY,
  formatStudyHours,
} from '../utils/planner';
import { StudyTask } from '../types/planner';

interface WeeklyProgressBarProps {
  tasks: StudyTask[];
  thisWeekDates: string[];
  overdueCount: number;
  todayTaskCount: number;
}

/**
 * Displays completion percentage progress bar for the current IST week
 * alongside planned study hours, today's load, and overdue task count.
 */
export function WeeklyProgressBar({
  tasks,
  thisWeekDates,
  overdueCount,
  todayTaskCount,
}: WeeklyProgressBarProps) {
  const weekSet = new Set(thisWeekDates);
  const thisWeekTasks = tasks.filter((task) => weekSet.has(task.date));
  const completedThisWeek = thisWeekTasks.filter((t) => t.completed).length;
  const totalThisWeek = thisWeekTasks.length;

  const completionPercent =
    totalThisWeek > 0
      ? Math.round((completedThisWeek / totalThisWeek) * 100)
      : 0;

  const totalWeekMinutes = thisWeekTasks.reduce(
    (sum, task) => sum + calculateDurationMinutes(task.startTime, task.endTime),
    0
  );

  const weekRangeLabel = `${formatDateDDMMYYYY(
    thisWeekDates[0]
  )} – ${formatDateDDMMYYYY(thisWeekDates[6])}`;

  return (
    <section
      aria-label="Weekly study progress"
      className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6"
    >
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
        {/* Progress Bar & Percentage */}
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                This Week&apos;s Progress
              </h2>
              <p className="text-xs text-slate-500 font-mono tabular-nums mt-0.5">
                {weekRangeLabel} (IST)
              </p>
            </div>

            <div className="flex items-baseline gap-2 font-mono tabular-nums">
              <span className="text-2xl font-bold text-slate-900">
                {completionPercent}%
              </span>
              <span className="text-xs text-slate-500">
                ({completedThisWeek}/{totalThisWeek}{' '}
                {totalThisWeek === 1 ? 'task' : 'tasks'})
              </span>
            </div>
          </div>

          <div
            role="progressbar"
            aria-valuenow={completionPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Percentage of tasks completed this week"
            className="mt-3 h-2.5 w-full bg-slate-100 rounded-full overflow-hidden"
          >
            <div
              className="h-full bg-blue-600 transition-all duration-200 rounded-full"
              style={{ width: `${completionPercent}%` }}
            />
          </div>
        </div>

        {/* Key Weekly Counters */}
        <div className="grid grid-cols-3 gap-4 sm:gap-6 pt-4 lg:pt-0 border-t lg:border-t-0 lg:border-l border-slate-200 lg:pl-6 shrink-0">
          <div>
            <p className="text-xs font-medium text-slate-500">Planned Hours</p>
            <p className="mt-1 text-lg font-semibold text-slate-900 font-mono tabular-nums">
              {formatStudyHours(totalWeekMinutes)}
            </p>
          </div>

          <div>
            <p className="text-xs font-medium text-slate-500">Today</p>
            <p className="mt-1 text-lg font-semibold text-blue-700 font-mono tabular-nums">
              {todayTaskCount}{' '}
              <span className="text-xs font-sans font-normal text-slate-500">
                {todayTaskCount === 1 ? 'task' : 'tasks'}
              </span>
            </p>
          </div>

          <div>
            <p className="text-xs font-medium text-slate-500">Overdue</p>
            <p
              className={`mt-1 text-lg font-semibold font-mono tabular-nums ${
                overdueCount > 0 ? 'text-rose-700' : 'text-slate-900'
              }`}
            >
              {overdueCount}{' '}
              <span className="text-xs font-sans font-normal text-slate-500">
                {overdueCount === 1 ? 'task' : 'tasks'}
              </span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
