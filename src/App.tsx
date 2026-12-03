/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ConfirmDeleteModal,
  DeleteConfirmTarget,
} from './components/ConfirmDeleteModal';
import { ExamCountdown } from './components/ExamCountdown';
import { PlannerBoard } from './components/PlannerBoard';
import { TaskForm } from './components/TaskForm';
import { WeeklyProgressBar } from './components/WeeklyProgressBar';
import {
  ExamItem,
  PlannerViewMode,
  StatusFilter,
  StudyTask,
  TaskFormErrors,
  TaskFormValues,
  TaskPriority,
} from './types/planner';
import {
  addDaysToISO,
  getTodayISTDateString,
  getWeekDates,
  isTaskOverdue,
  isTaskToday,
  loadExamsFromStorage,
  loadTasksFromStorage,
  parseTimeToMinutes,
  saveExamsToStorage,
  saveTasksToStorage,
  sortTasksChronologically,
  formatDateDDMMYYYY,
} from './utils/planner';

/**
 * Generates a unique ID for tasks and exams.
 */
function createId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

/**
 * Returns default values for the study task form using today's IST date.
 */
function createDefaultTaskFormValues(): TaskFormValues {
  return {
    title: '',
    subject: '',
    date: getTodayISTDateString(),
    startTime: '18:00',
    endTime: '19:30',
    priority: 'Medium',
    note: '',
  };
}

/**
 * Validates task form inputs: title and date required, endTime strictly after startTime.
 */
function validateTaskForm(values: TaskFormValues): TaskFormErrors {
  const errors: TaskFormErrors = {};

  if (!values.title.trim()) {
    errors.title = 'Please enter a task title.';
  }

  if (!values.date.trim()) {
    errors.date = 'Please select a date.';
  }

  if (!values.startTime.trim()) {
    errors.startTime = 'Please select a start time.';
  }

  if (!values.endTime.trim()) {
    errors.endTime = 'Please select an end time.';
  } else if (values.startTime.trim()) {
    const startMinutes = parseTimeToMinutes(values.startTime);
    const endMinutes = parseTimeToMinutes(values.endTime);
    if (
      !Number.isFinite(startMinutes) ||
      !Number.isFinite(endMinutes) ||
      endMinutes <= startMinutes
    ) {
      errors.endTime = 'End time must be after start time.';
    }
  }

  return errors;
}

export default function App() {
  const todayIST = getTodayISTDateString();

  // Persistent tasks and exams initialized from localStorage
  const [tasks, setTasks] = useState<StudyTask[]>(() => loadTasksFromStorage());
  const [exams, setExams] = useState<ExamItem[]>(() => loadExamsFromStorage());

  // Controlled task form state & active edit ID
  const [formValues, setFormValues] = useState<TaskFormValues>(() =>
    createDefaultTaskFormValues()
  );
  const [formErrors, setFormErrors] = useState<TaskFormErrors>({});
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);

  // Planner view & filter controls
  const [viewMode, setViewMode] = useState<PlannerViewMode>('weekly');
  const [weekAnchorDate, setWeekAnchorDate] = useState<string>(() => todayIST);
  const [searchQuery, setSearchQuery] = useState('');
  const [subjectFilter, setSubjectFilter] = useState<string>('All');
  const [priorityFilter, setPriorityFilter] = useState<'All' | TaskPriority>(
    'All'
  );
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');

  // Confirmation modal target (task or exam)
  const [deleteTarget, setDeleteTarget] = useState<DeleteConfirmTarget>(null);

  const titleInputRef = useRef<HTMLInputElement | null>(null);

  // Persist tasks and exams in browser localStorage
  useEffect(() => {
    saveTasksToStorage(tasks);
  }, [tasks]);

  useEffect(() => {
    saveExamsToStorage(exams);
  }, [exams]);

  // Week date arrays (IST Monday..Sunday)
  const thisWeekDates = useMemo(() => getWeekDates(todayIST), [todayIST]);
  const activeWeekDates = useMemo(
    () => getWeekDates(weekAnchorDate),
    [weekAnchorDate]
  );

  // Weekly metrics across all tasks
  const { overdueCount, todayTaskCount } = useMemo(() => {
    let overdue = 0;
    let todayCount = 0;
    for (const task of tasks) {
      if (isTaskOverdue(task, todayIST)) overdue += 1;
      if (isTaskToday(task, todayIST)) todayCount += 1;
    }
    return { overdueCount: overdue, todayTaskCount: todayCount };
  }, [tasks, todayIST]);

  // Distinct subjects extracted from current tasks for the filter dropdown
  const availableSubjects = useMemo(() => {
    const subjectSet = new Set<string>();
    for (const task of tasks) {
      if (task.subject.trim()) {
        subjectSet.add(task.subject.trim());
      }
    }
    return Array.from(subjectSet).sort((a, b) => a.localeCompare(b));
  }, [tasks]);

  // Apply search + subject + priority + status filters, sorted chronologically
  const filteredTasks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = tasks.filter((task) => {
      if (subjectFilter !== 'All' && task.subject !== subjectFilter) {
        return false;
      }
      if (priorityFilter !== 'All' && task.priority !== priorityFilter) {
        return false;
      }
      if (statusFilter === 'Completed' && !task.completed) {
        return false;
      }
      if (statusFilter === 'Pending' && task.completed) {
        return false;
      }
      if (statusFilter === 'Overdue' && !isTaskOverdue(task, todayIST)) {
        return false;
      }
      if (
        query &&
        !task.title.toLowerCase().includes(query) &&
        !task.subject.toLowerCase().includes(query)
      ) {
        return false;
      }
      return true;
    });

    return sortTasksChronologically(filtered);
  }, [
    tasks,
    subjectFilter,
    priorityFilter,
    statusFilter,
    searchQuery,
    todayIST,
  ]);

  const focusFormTitle = () => {
    titleInputRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'center',
    });
    titleInputRef.current?.focus();
  };

  // Update a form field and clear its inline error
  const handleFieldChange = <K extends keyof TaskFormValues>(
    field: K,
    value: TaskFormValues[K]
  ) => {
    setFormValues((prev) => ({ ...prev, [field]: value }));

    if (
      field === 'title' ||
      field === 'date' ||
      field === 'startTime' ||
      field === 'endTime'
    ) {
      const errorKey: keyof TaskFormErrors = field;
      setFormErrors((prev) => {
        if (!prev[errorKey] && !(field === 'startTime' && prev.endTime)) {
          return prev;
        }
        const next = { ...prev };
        delete next[errorKey];
        if (field === 'startTime') {
          delete next.endTime;
        }
        return next;
      });
    }
  };

  // Create or update a study task
  const handleTaskFormSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const errors = validateTaskForm(formValues);
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      if (errors.title) {
        titleInputRef.current?.focus();
      }
      return;
    }

    const cleanTitle = formValues.title.trim();
    const cleanSubject = formValues.subject.trim() || 'General';
    const cleanNote = formValues.note.trim();

    if (editingTaskId) {
      setTasks((prev) =>
        prev.map((task) =>
          task.id === editingTaskId
            ? {
                ...task,
                title: cleanTitle,
                subject: cleanSubject,
                date: formValues.date,
                startTime: formValues.startTime,
                endTime: formValues.endTime,
                priority: formValues.priority,
                note: cleanNote,
              }
            : task
        )
      );
      setEditingTaskId(null);
    } else {
      const newTask: StudyTask = {
        id: createId('task'),
        title: cleanTitle,
        subject: cleanSubject,
        date: formValues.date,
        startTime: formValues.startTime,
        endTime: formValues.endTime,
        priority: formValues.priority,
        note: cleanNote,
        completed: false,
        createdAt: Date.now(),
      };
      setTasks((prev) => [...prev, newTask]);
    }

    // Ensure Weekly View shows the week of the added/updated task
    setWeekAnchorDate(formValues.date);
    setFormValues(createDefaultTaskFormValues());
    setFormErrors({});
  };

  // Load an existing task back into the form for editing
  const handleEditTask = (task: StudyTask) => {
    setEditingTaskId(task.id);
    setFormValues({
      title: task.title,
      subject: task.subject,
      date: task.date,
      startTime: task.startTime,
      endTime: task.endTime,
      priority: task.priority,
      note: task.note,
    });
    setFormErrors({});
    focusFormTitle();
  };

  const handleCancelEdit = () => {
    setEditingTaskId(null);
    setFormValues(createDefaultTaskFormValues());
    setFormErrors({});
  };

  const handleToggleTaskComplete = (taskId: string) => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === taskId ? { ...task, completed: !task.completed } : task
      )
    );
  };

  const handleAddExam = (subject: string, date: string) => {
    const newExam: ExamItem = {
      id: createId('exam'),
      subject,
      date,
      createdAt: Date.now(),
    };
    setExams((prev) => [...prev, newExam]);
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;

    if (deleteTarget.kind === 'task') {
      const targetId = deleteTarget.task.id;
      setTasks((prev) => prev.filter((item) => item.id !== targetId));
      if (editingTaskId === targetId) {
        handleCancelEdit();
      }
    } else if (deleteTarget.kind === 'exam') {
      const targetId = deleteTarget.exam.id;
      setExams((prev) => prev.filter((item) => item.id !== targetId));
    }

    setDeleteTarget(null);
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setSubjectFilter('All');
    setPriorityFilter('All');
    setStatusFilter('All');
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Top Bar */}
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
          >
            StudyTrack
          </a>

          <nav
            aria-label="Primary sections"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
          >
            <a
              href="#progress"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Progress
            </a>
            <a
              href="#task-form"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Add Task
            </a>
            <a
              href="#schedule"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Schedule
            </a>
            <a
              href="#exams"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Exam Countdown
            </a>
          </nav>

          <button
            type="button"
            onClick={() => {
              if (editingTaskId) handleCancelEdit();
              focusFormTitle();
            }}
            className="px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-blue-700"
          >
            New Task
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main
        id="top"
        className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6"
      >
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
              College Study Planner
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Plan daily study hours, track exam countdowns, and stay ahead of
              deadlines · Today (IST):{' '}
              <span className="font-mono tabular-nums text-slate-700">
                {formatDateDDMMYYYY(todayIST)}
              </span>
            </p>
          </div>
        </div>

        {/* Weekly Progress Bar */}
        <div id="progress">
          <WeeklyProgressBar
            tasks={tasks}
            thisWeekDates={thisWeekDates}
            overdueCount={overdueCount}
            todayTaskCount={todayTaskCount}
          />
        </div>

        {/* Two-Column Workspace: Task Form + Exam Countdown on Left, Schedule on Right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-4 space-y-6">
            <div id="task-form">
              <TaskForm
                values={formValues}
                errors={formErrors}
                isEditing={editingTaskId !== null}
                titleInputRef={titleInputRef}
                onFieldChange={handleFieldChange}
                onSubmit={handleTaskFormSubmit}
                onCancelEdit={handleCancelEdit}
              />
            </div>

            <div id="exams">
              <ExamCountdown
                exams={exams}
                todayIST={todayIST}
                onAddExam={handleAddExam}
                onRequestDeleteExam={(exam) =>
                  setDeleteTarget({ kind: 'exam', exam })
                }
              />
            </div>
          </div>

          <div id="schedule" className="lg:col-span-8">
            <PlannerBoard
              filteredTasks={filteredTasks}
              allTasksCount={tasks.length}
              todayIST={todayIST}
              weekDates={activeWeekDates}
              viewMode={viewMode}
              searchQuery={searchQuery}
              subjectFilter={subjectFilter}
              priorityFilter={priorityFilter}
              statusFilter={statusFilter}
              availableSubjects={availableSubjects}
              editingTaskId={editingTaskId}
              onViewModeChange={setViewMode}
              onSearchChange={setSearchQuery}
              onSubjectFilterChange={setSubjectFilter}
              onPriorityFilterChange={setPriorityFilter}
              onStatusFilterChange={setStatusFilter}
              onResetFilters={handleResetFilters}
              onPrevWeek={() =>
                setWeekAnchorDate((prev) => addDaysToISO(prev, -7))
              }
              onCurrentWeek={() => setWeekAnchorDate(todayIST)}
              onNextWeek={() =>
                setWeekAnchorDate((prev) => addDaysToISO(prev, 7))
              }
              onToggleTaskComplete={handleToggleTaskComplete}
              onEditTask={handleEditTask}
              onRequestDeleteTask={(task) =>
                setDeleteTarget({ kind: 'task', task })
              }
              onFocusTaskForm={focusFormTitle}
            />
          </div>
        </div>
      </main>

      {/* Delete Confirmation Popup */}
      <ConfirmDeleteModal
        target={deleteTarget}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
