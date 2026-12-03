import {
  BookOpen,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  List,
  Pencil,
  RotateCcw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  PlannerViewMode,
  StatusFilter,
  StudyTask,
  TASK_PRIORITIES,
  TaskPriority,
} from '../types/planner';
import {
  calculateDurationMinutes,
  formatDateDDMMYYYY,
  formatStudyHours,
  formatTime12Hour,
  getFullDayHeadingIST,
  getShortWeekdayIST,
  isTaskOverdue,
  isTaskToday,
} from '../utils/planner';

interface PlannerBoardProps {
  filteredTasks: StudyTask[];
  allTasksCount: number;
  todayIST: string;
  weekDates: string[];
  viewMode: PlannerViewMode;
  searchQuery: string;
  subjectFilter: string;
  priorityFilter: 'All' | TaskPriority;
  statusFilter: StatusFilter;
  availableSubjects: string[];
  editingTaskId: string | null;
  onViewModeChange: (mode: PlannerViewMode) => void;
  onSearchChange: (value: string) => void;
  onSubjectFilterChange: (value: string) => void;
  onPriorityFilterChange: (value: 'All' | TaskPriority) => void;
  onStatusFilterChange: (value: StatusFilter) => void;
  onResetFilters: () => void;
  onPrevWeek: () => void;
  onCurrentWeek: () => void;
  onNextWeek: () => void;
  onToggleTaskComplete: (taskId: string) => void;
  onEditTask: (task: StudyTask) => void;
  onRequestDeleteTask: (task: StudyTask) => void;
  onFocusTaskForm: () => void;
}

const PRIORITY_TEXT_CLASS: Record<TaskPriority, string> = {
  High: 'text-rose-700 font-medium',
  Medium: 'text-amber-700 font-medium',
  Low: 'text-slate-600',
};

/**
 * Renders an individual study task row with overdue/today visual states,
 * completion checkbox, unboxed metadata, and Edit/Delete actions.
 */
function TaskCard({
  task,
  todayIST,
  isBeingEdited,
  onToggleComplete,
  onEdit,
  onDelete,
}: {
  task: StudyTask;
  todayIST: string;
  isBeingEdited: boolean;
  onToggleComplete: (id: string) => void;
  onEdit: (task: StudyTask) => void;
  onDelete: (task: StudyTask) => void;
}) {
  const overdue = isTaskOverdue(task, todayIST);
  const isToday = isTaskToday(task, todayIST);
  const durationMinutes = calculateDurationMinutes(
    task.startTime,
    task.endTime
  );

  // Surface styling: red for overdue, blue for today, muted for completed
  let containerClass = 'bg-white border-slate-200';
  if (overdue) {
    containerClass = 'bg-rose-50/75 border-rose-200';
  } else if (isToday && !task.completed) {
    containerClass = 'bg-blue-50/75 border-blue-200';
  } else if (isToday && task.completed) {
    containerClass = 'bg-blue-50/40 border-blue-200/80';
  } else if (task.completed) {
    containerClass = 'bg-slate-50/80 border-slate-200';
  }

  if (isBeingEdited) {
    containerClass += ' ring-2 ring-blue-600/30';
  }

  return (
    <div
      className={`border rounded-lg p-3.5 sm:p-4 transition-colors duration-150 ${containerClass}`}
    >
      <div className="flex items-start gap-3">
        {/* Completion Checkbox */}
        <label className="pt-0.5 flex items-center cursor-pointer shrink-0">
          <input
            type="checkbox"
            checked={task.completed}
            onChange={() => onToggleComplete(task.id)}
            aria-label={`Mark "${task.title}" as ${
              task.completed ? 'pending' : 'completed'
            }`}
            className="w-4 h-4 rounded border-slate-300 text-blue-600 focus-visible:ring-2 focus-visible:ring-blue-600 cursor-pointer"
          />
        </label>

        {/* Task Content */}
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p
              className={`text-sm font-semibold break-words ${
                task.completed
                  ? 'line-through text-slate-500'
                  : overdue
                  ? 'text-rose-950'
                  : isToday
                  ? 'text-blue-950'
                  : 'text-slate-900'
              }`}
            >
              {task.title}
            </p>

            {/* Explicit text status indicators (no pill boxes) */}
            <div className="flex items-center gap-2 text-xs shrink-0">
              {overdue && (
                <span className="font-semibold text-rose-700">Overdue</span>
              )}
              {!overdue && isToday && !task.completed && (
                <span className="font-semibold text-blue-700">Today</span>
              )}
              {task.completed && (
                <span className="font-medium text-emerald-700">Completed</span>
              )}
              {isBeingEdited && (
                <span className="font-medium text-blue-700">· Editing</span>
              )}
            </div>
          </div>

          {/* Unboxed Metadata Line */}
          <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-600">
            <span className="font-medium text-slate-800">{task.subject}</span>
            <span aria-hidden="true" className="text-slate-300">
              ·
            </span>
            <span className={PRIORITY_TEXT_CLASS[task.priority]}>
              {task.priority} Priority
            </span>
            <span aria-hidden="true" className="text-slate-300">
              ·
            </span>
            <span className="inline-flex items-center gap-1 font-mono tabular-nums text-slate-600">
              <Clock className="w-3 h-3 text-slate-400" aria-hidden="true" />
              <span>
                {formatTime12Hour(task.startTime)} –{' '}
                {formatTime12Hour(task.endTime)}
              </span>
              {durationMinutes > 0 && (
                <span className="text-slate-400">
                  ({formatStudyHours(durationMinutes)})
                </span>
              )}
            </span>
          </div>

          {task.note && (
            <p className="mt-2 text-xs text-slate-600 leading-relaxed break-words">
              {task.note}
            </p>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => onEdit(task)}
            aria-label={`Edit ${task.title}`}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[34px] text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-white/80 rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Edit</span>
          </button>
          <button
            type="button"
            onClick={() => onDelete(task)}
            aria-label={`Delete ${task.title}`}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[34px] text-xs font-medium text-rose-600 hover:text-rose-700 hover:bg-rose-100/70 rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600"
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Delete</span>
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * Main Study Planner board supporting Weekly Planner view, List view,
 * multi-criteria filters, search, and per-day planned study hours.
 */
export function PlannerBoard({
  filteredTasks,
  allTasksCount,
  todayIST,
  weekDates,
  viewMode,
  searchQuery,
  subjectFilter,
  priorityFilter,
  statusFilter,
  availableSubjects,
  editingTaskId,
  onViewModeChange,
  onSearchChange,
  onSubjectFilterChange,
  onPriorityFilterChange,
  onStatusFilterChange,
  onResetFilters,
  onPrevWeek,
  onCurrentWeek,
  onNextWeek,
  onToggleTaskComplete,
  onEditTask,
  onRequestDeleteTask,
  onFocusTaskForm,
}: PlannerBoardProps) {
  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    subjectFilter !== 'All' ||
    priorityFilter !== 'All' ||
    statusFilter !== 'All';

  // Group filtered tasks by YYYY-MM-DD
  const tasksByDate = new Map<string, StudyTask[]>();
  for (const task of filteredTasks) {
    const bucket = tasksByDate.get(task.date) ?? [];
    bucket.push(task);
    tasksByDate.set(task.date, bucket);
  }

  // Distinct sorted dates for List View
  const sortedDatesForList = Array.from(tasksByDate.keys()).sort((a, b) =>
    a.localeCompare(b)
  );

  // Tasks falling within the currently selected week (for Weekly View)
  const weekTasksCount = weekDates.reduce(
    (sum, date) => sum + (tasksByDate.get(date)?.length ?? 0),
    0
  );

  return (
    <section
      aria-labelledby="planner-board-heading"
      className="bg-white border border-slate-200 rounded-xl overflow-hidden"
    >
      {/* Top Toolbar: Heading + View Switcher */}
      <div className="px-5 py-5 sm:px-6 border-b border-slate-200 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2
              id="planner-board-heading"
              className="text-lg font-semibold text-slate-900"
            >
              Study Schedule
            </h2>
            <p className="mt-0.5 text-sm text-slate-500">
              Review daily study hours, track deadlines, and check off completed
              sessions.
            </p>
          </div>

          {/* Weekly vs List Segmented Toggle */}
          <div
            role="group"
            aria-label="Planner view mode"
            className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start sm:self-auto shrink-0"
          >
            <button
              type="button"
              onClick={() => onViewModeChange('weekly')}
              aria-pressed={viewMode === 'weekly'}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[34px] text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                viewMode === 'weekly'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <CalendarDays className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Weekly Planner</span>
            </button>

            <button
              type="button"
              onClick={() => onViewModeChange('list')}
              aria-pressed={viewMode === 'list'}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[34px] text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                viewMode === 'list'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <List className="w-3.5 h-3.5" aria-hidden="true" />
              <span>List View</span>
            </button>
          </div>
        </div>

        {/* Search & Multi-Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
          {/* Search Title */}
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search tasks..."
              aria-label="Search tasks by title or subject"
              className="w-full min-h-[40px] pl-9 pr-8 py-2 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-lg placeholder:text-slate-400 focus:bg-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            />
            {searchQuery.length > 0 && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear task search"
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          {/* Filter by Subject */}
          <div>
            <select
              value={subjectFilter}
              onChange={(e) => onSubjectFilterChange(e.target.value)}
              aria-label="Filter by subject"
              className="w-full min-h-[40px] px-3 py-2 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              <option value="All">All Subjects</option>
              {availableSubjects.map((subj) => (
                <option key={subj} value={subj}>
                  {subj}
                </option>
              ))}
            </select>
          </div>

          {/* Filter by Priority */}
          <div>
            <select
              value={priorityFilter}
              onChange={(e) =>
                onPriorityFilterChange(e.target.value as 'All' | TaskPriority)
              }
              aria-label="Filter by priority"
              className="w-full min-h-[40px] px-3 py-2 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              <option value="All">All Priorities</option>
              {TASK_PRIORITIES.map((priority) => (
                <option key={priority} value={priority}>
                  {priority} Priority
                </option>
              ))}
            </select>
          </div>

          {/* Filter by Status */}
          <div>
            <select
              value={statusFilter}
              onChange={(e) =>
                onStatusFilterChange(e.target.value as StatusFilter)
              }
              aria-label="Filter by status"
              className="w-full min-h-[40px] px-3 py-2 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              <option value="All">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="Completed">Completed</option>
              <option value="Overdue">Overdue</option>
            </select>
          </div>
        </div>

        {/* Week Navigation Bar (shown in Weekly mode) & Reset Filters */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          {viewMode === 'weekly' ? (
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center border border-slate-200 rounded-lg overflow-hidden bg-slate-50">
                <button
                  type="button"
                  onClick={onPrevWeek}
                  aria-label="Previous week"
                  className="p-2 text-slate-600 hover:text-slate-900 hover:bg-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-600"
                >
                  <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={onCurrentWeek}
                  className="px-3 py-1.5 text-xs font-medium text-slate-700 hover:text-slate-900 hover:bg-white border-x border-slate-200 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-600"
                >
                  This Week
                </button>
                <button
                  type="button"
                  onClick={onNextWeek}
                  aria-label="Next week"
                  className="p-2 text-slate-600 hover:text-slate-900 hover:bg-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-600"
                >
                  <ChevronRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
              <span className="text-xs font-mono tabular-nums text-slate-500">
                {formatDateDDMMYYYY(weekDates[0])} –{' '}
                {formatDateDDMMYYYY(weekDates[6])}
              </span>
            </div>
          ) : (
            <span className="text-xs text-slate-500 tabular-nums">
              Showing {filteredTasks.length} of {allTasksCount}{' '}
              {allTasksCount === 1 ? 'task' : 'tasks'}
            </span>
          )}

          {hasActiveFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-700 hover:text-slate-900 underline underline-offset-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
            >
              <RotateCcw className="w-3 h-3" aria-hidden="true" />
              <span>Reset filters</span>
            </button>
          )}
        </div>
      </div>

      {/* Empty States */}
      {allTasksCount === 0 ? (
        <div className="px-6 py-14 text-center">
          <div className="mx-auto w-11 h-11 rounded-xl bg-slate-100 text-slate-500 flex items-center justify-center">
            <BookOpen className="w-5 h-5" aria-hidden="true" />
          </div>
          <h3 className="mt-4 text-base font-semibold text-slate-900">
            No study tasks planned yet
          </h3>
          <p className="mt-1.5 max-w-md mx-auto text-sm text-slate-500 leading-relaxed">
            Add your lectures, problem sets, or exam revision blocks using the
            form. Everything stays saved in your browser.
          </p>
          <button
            type="button"
            onClick={onFocusTaskForm}
            className="mt-5 inline-flex items-center justify-center min-h-[40px] px-4 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-blue-700"
          >
            Add First Task
          </button>
        </div>
      ) : filteredTasks.length === 0 ? (
        <div className="px-6 py-12 text-center">
          <h3 className="text-base font-semibold text-slate-900">
            No matching study tasks
          </h3>
          <p className="mt-1.5 max-w-sm mx-auto text-sm text-slate-500">
            No tasks matched your current search or filter settings.
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="mt-4 inline-flex items-center justify-center min-h-[40px] px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              Reset Filters
            </button>
          )}
        </div>
      ) : viewMode === 'weekly' ? (
        <div className="p-5 sm:p-6 space-y-6">
          {/* Compact 7-day overview strip showing planned hours per day */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
            {weekDates.map((date) => {
              const dayTasks = tasksByDate.get(date) ?? [];
              const dayMinutes = dayTasks.reduce(
                (sum, t) =>
                  sum + calculateDurationMinutes(t.startTime, t.endTime),
                0
              );
              const isToday = date === todayIST;

              return (
                <div
                  key={`strip-${date}`}
                  className={`border rounded-lg px-3 py-2.5 ${
                    isToday
                      ? 'bg-blue-50 border-blue-200'
                      : 'bg-slate-50/70 border-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span
                      className={`text-xs font-semibold ${
                        isToday ? 'text-blue-700' : 'text-slate-700'
                      }`}
                    >
                      {getShortWeekdayIST(date)}
                    </span>
                    <span className="text-xs font-mono tabular-nums text-slate-500">
                      {formatDateDDMMYYYY(date).slice(0, 5)}
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm font-semibold font-mono tabular-nums text-slate-900">
                    {formatStudyHours(dayMinutes)}
                  </p>
                  <p className="text-xs text-slate-500 tabular-nums">
                    {dayTasks.length}{' '}
                    {dayTasks.length === 1 ? 'task' : 'tasks'}
                  </p>
                </div>
              );
            })}
          </div>

          {weekTasksCount === 0 ? (
            <div className="py-8 text-center border border-dashed border-slate-200 rounded-xl">
              <p className="text-sm font-medium text-slate-700">
                No tasks scheduled for this week
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Use the week arrows above or switch to List View to see tasks on
                other dates.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {weekDates.map((date) => {
                const dayTasks = tasksByDate.get(date) ?? [];
                const dayMinutes = dayTasks.reduce(
                  (sum, t) =>
                    sum + calculateDurationMinutes(t.startTime, t.endTime),
                  0
                );
                const isToday = date === todayIST;
                const hasOverdueOnDay = dayTasks.some((t) =>
                  isTaskOverdue(t, todayIST)
                );

                return (
                  <div
                    key={date}
                    className={`border rounded-xl overflow-hidden ${
                      isToday
                        ? 'border-blue-300'
                        : hasOverdueOnDay
                        ? 'border-rose-200'
                        : 'border-slate-200'
                    }`}
                  >
                    <div
                      className={`px-4 py-3 border-b flex flex-wrap items-center justify-between gap-2 ${
                        isToday
                          ? 'bg-blue-50 border-blue-200'
                          : hasOverdueOnDay
                          ? 'bg-rose-50/50 border-rose-200'
                          : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <h3
                          className={`text-sm font-semibold ${
                            isToday ? 'text-blue-800' : 'text-slate-900'
                          }`}
                        >
                          {getFullDayHeadingIST(date)}
                        </h3>
                        {isToday && (
                          <span className="text-xs font-semibold text-blue-700">
                            · Today
                          </span>
                        )}
                      </div>

                      <span className="text-xs font-mono tabular-nums text-slate-600">
                        Total: {formatStudyHours(dayMinutes)}
                      </span>
                    </div>

                    {dayTasks.length === 0 ? (
                      <p className="px-4 py-3 text-xs text-slate-400">
                        No study tasks planned for this day.
                      </p>
                    ) : (
                      <div className="p-3 space-y-2.5 bg-white">
                        {dayTasks.map((task) => (
                          <TaskCard
                            key={task.id}
                            task={task}
                            todayIST={todayIST}
                            isBeingEdited={task.id === editingTaskId}
                            onToggleComplete={onToggleTaskComplete}
                            onEdit={onEditTask}
                            onDelete={onRequestDeleteTask}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        /* List View grouped by date */
        <div className="p-5 sm:p-6 space-y-5">
          {sortedDatesForList.map((date) => {
            const dayTasks = tasksByDate.get(date) ?? [];
            const dayMinutes = dayTasks.reduce(
              (sum, t) =>
                sum + calculateDurationMinutes(t.startTime, t.endTime),
              0
            );
            const isToday = date === todayIST;
            const hasOverdueOnDay = dayTasks.some((t) =>
              isTaskOverdue(t, todayIST)
            );

            return (
              <div
                key={`list-${date}`}
                className={`border rounded-xl overflow-hidden ${
                  isToday
                    ? 'border-blue-300'
                    : hasOverdueOnDay
                    ? 'border-rose-200'
                    : 'border-slate-200'
                }`}
              >
                <div
                  className={`px-4 py-3 border-b flex flex-wrap items-center justify-between gap-2 ${
                    isToday
                      ? 'bg-blue-50 border-blue-200'
                      : hasOverdueOnDay
                      ? 'bg-rose-50/50 border-rose-200'
                      : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <h3
                      className={`text-sm font-semibold ${
                        isToday ? 'text-blue-800' : 'text-slate-900'
                      }`}
                    >
                      {getFullDayHeadingIST(date)}
                    </h3>
                    {isToday && (
                      <span className="text-xs font-semibold text-blue-700">
                        · Today
                      </span>
                    )}
                    {hasOverdueOnDay && !isToday && (
                      <span className="text-xs font-semibold text-rose-700">
                        · Overdue
                      </span>
                    )}
                  </div>

                  <span className="text-xs font-mono tabular-nums text-slate-600">
                    Total planned: {formatStudyHours(dayMinutes)}
                  </span>
                </div>

                <div className="p-3 space-y-2.5 bg-white">
                  {dayTasks.map((task) => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      todayIST={todayIST}
                      isBeingEdited={task.id === editingTaskId}
                      onToggleComplete={onToggleTaskComplete}
                      onEdit={onEditTask}
                      onDelete={onRequestDeleteTask}
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
