/**
 * Task priority levels.
 */
export const TASK_PRIORITIES = ['High', 'Medium', 'Low'] as const;
export type TaskPriority = (typeof TASK_PRIORITIES)[number];

/**
 * Task completion status.
 */
export type TaskStatus = 'Pending' | 'Completed';

/**
 * Filter option for task status including Overdue virtual state.
 */
export type StatusFilter = 'All' | TaskStatus | 'Overdue';

/**
 * Planner display mode.
 */
export type PlannerViewMode = 'weekly' | 'list';

/**
 * Common Indian college subject suggestions for quick entry.
 */
export const SUGGESTED_SUBJECTS = [
  'Mathematics',
  'Physics',
  'Chemistry',
  'Data Structures',
  'DBMS',
  'Operating Systems',
  'Computer Networks',
  'Economics',
  'Accountancy',
  'English',
] as const;

/**
 * Core study task record persisted in localStorage.
 */
export interface StudyTask {
  id: string;
  title: string;
  subject: string;
  date: string; // YYYY-MM-DD (IST)
  startTime: string; // HH:MM (24-hour)
  endTime: string; // HH:MM (24-hour)
  priority: TaskPriority;
  note: string;
  completed: boolean;
  createdAt: number;
}

/**
 * Controlled task form values before validation.
 */
export interface TaskFormValues {
  title: string;
  subject: string;
  date: string;
  startTime: string;
  endTime: string;
  priority: TaskPriority;
  note: string;
}

/**
 * Validation error messages keyed by form field.
 */
export interface TaskFormErrors {
  title?: string;
  date?: string;
  startTime?: string;
  endTime?: string;
}

/**
 * Exam countdown item persisted in localStorage.
 */
export interface ExamItem {
  id: string;
  subject: string;
  date: string; // YYYY-MM-DD (IST)
  createdAt: number;
}

/**
 * Validation errors for the exam countdown form.
 */
export interface ExamFormErrors {
  subject?: string;
  date?: string;
}
