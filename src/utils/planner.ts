import {
  ExamItem,
  StudyTask,
  TASK_PRIORITIES,
  TaskPriority,
} from '../types/planner';

const TASKS_STORAGE_KEY = 'india_study_planner_tasks_v1';
const EXAMS_STORAGE_KEY = 'india_study_planner_exams_v1';
const IST_TIMEZONE = 'Asia/Kolkata';

/**
 * Returns today's date in Indian Standard Time (IST) as YYYY-MM-DD.
 */
export function getTodayISTDateString(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: IST_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

/**
 * Formats a YYYY-MM-DD date string into DD/MM/YYYY in IST.
 */
export function formatDateDDMMYYYY(isoDate: string): string {
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;

  const year = Number(parts[0]);
  const month = Number(parts[1]);
  const day = Number(parts[2]);
  if (!year || !month || !day) return isoDate;

  const safeUtc = new Date(Date.UTC(year, month - 1, day, 6, 30, 0));
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: IST_TIMEZONE,
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(safeUtc);
}

/**
 * Formats a YYYY-MM-DD string into a short weekday label (e.g., "Thu") in IST.
 */
export function getShortWeekdayIST(isoDate: string): string {
  const parts = isoDate.split('-');
  if (parts.length !== 3) return '';

  const year = Number(parts[0]);
  const month = Number(parts[1]);
  const day = Number(parts[2]);
  if (!year || !month || !day) return '';

  const safeUtc = new Date(Date.UTC(year, month - 1, day, 6, 30, 0));
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: IST_TIMEZONE,
    weekday: 'short',
  }).format(safeUtc);
}

/**
 * Formats a YYYY-MM-DD string into a readable weekday + date label (e.g., "Thursday, 03/12/2026").
 */
export function getFullDayHeadingIST(isoDate: string): string {
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;

  const year = Number(parts[0]);
  const month = Number(parts[1]);
  const day = Number(parts[2]);
  if (!year || !month || !day) return isoDate;

  const safeUtc = new Date(Date.UTC(year, month - 1, day, 6, 30, 0));
  const weekday = new Intl.DateTimeFormat('en-IN', {
    timeZone: IST_TIMEZONE,
    weekday: 'long',
  }).format(safeUtc);
  return `${weekday}, ${formatDateDDMMYYYY(isoDate)}`;
}

/**
 * Adds a signed number of days to a YYYY-MM-DD date string using UTC calendar math.
 */
export function addDaysToISO(isoDate: string, deltaDays: number): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dateObj = new Date(Date.UTC(y, m - 1, d + deltaDays));
  const year = dateObj.getUTCFullYear();
  const month = String(dateObj.getUTCMonth() + 1).padStart(2, '0');
  const day = String(dateObj.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Returns the Monday..Sunday YYYY-MM-DD dates for the week containing anchorDate.
 */
export function getWeekDates(anchorDate: string): string[] {
  const [y, m, d] = anchorDate.split('-').map(Number);
  const utcDate = new Date(Date.UTC(y, m - 1, d));
  const dayOfWeek = utcDate.getUTCDay(); // 0 = Sun, 1 = Mon, ...
  const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  const monday = addDaysToISO(anchorDate, mondayOffset);

  return Array.from({ length: 7 }, (_, index) =>
    addDaysToISO(monday, index)
  );
}

/**
 * Computes signed integer day difference (targetDate - baseDate) in calendar days.
 */
export function getDayDifference(targetDate: string, baseDate: string): number {
  const [ty, tm, td] = targetDate.split('-').map(Number);
  const [by, bm, bd] = baseDate.split('-').map(Number);
  const targetMs = Date.UTC(ty, tm - 1, td);
  const baseMs = Date.UTC(by, bm - 1, bd);
  return Math.round((targetMs - baseMs) / (1000 * 60 * 60 * 24));
}

/**
 * Converts HH:MM to total minutes since midnight.
 */
export function parseTimeToMinutes(timeStr: string): number {
  const [hours, minutes] = timeStr.split(':').map(Number);
  if (!Number.isFinite(hours) || !Number.isFinite(minutes)) return NaN;
  return hours * 60 + minutes;
}

/**
 * Calculates study duration in minutes between startTime and endTime.
 */
export function calculateDurationMinutes(
  startTime: string,
  endTime: string
): number {
  const start = parseTimeToMinutes(startTime);
  const end = parseTimeToMinutes(endTime);
  if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) {
    return 0;
  }
  return end - start;
}

/**
 * Formats total minutes as crisp study hours (e.g., "1.5 hrs" or "0 hrs").
 */
export function formatStudyHours(totalMinutes: number): string {
  if (totalMinutes <= 0) return '0 hrs';
  const hours = totalMinutes / 60;
  const formatted = Number.isInteger(hours)
    ? String(hours)
    : hours.toFixed(1).replace(/\.0$/, '');
  return `${formatted} ${hours === 1 ? 'hr' : 'hrs'}`;
}

/**
 * Formats HH:MM 24-hour string into compact 12-hour IST-friendly label (e.g., "06:30 PM").
 */
export function formatTime12Hour(timeStr: string): string {
  const [h, m] = timeStr.split(':').map(Number);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return timeStr;
  const suffix = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${String(hour12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${suffix}`;
}

/**
 * Determines whether a task is overdue relative to today's IST date.
 */
export function isTaskOverdue(task: StudyTask, todayIST: string): boolean {
  return !task.completed && task.date < todayIST;
}

/**
 * Determines whether a task is scheduled for today (IST).
 */
export function isTaskToday(task: StudyTask, todayIST: string): boolean {
  return task.date === todayIST;
}

/**
 * Sorts tasks chronologically by date, then start time, then creation order.
 */
export function sortTasksChronologically(tasks: StudyTask[]): StudyTask[] {
  return [...tasks].sort((a, b) => {
    const dateDiff = a.date.localeCompare(b.date);
    if (dateDiff !== 0) return dateDiff;
    const startDiff = a.startTime.localeCompare(b.startTime);
    if (startDiff !== 0) return startDiff;
    return a.createdAt - b.createdAt;
  });
}

function isValidPriority(value: unknown): value is TaskPriority {
  return (
    typeof value === 'string' &&
    (TASK_PRIORITIES as readonly string[]).includes(value)
  );
}

/**
 * Loads study tasks safely from browser localStorage.
 */
export function loadTasksFromStorage(): StudyTask[] {
  try {
    const raw = window.localStorage.getItem(TASKS_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed
      .filter((item): item is StudyTask => {
        if (!item || typeof item !== 'object') return false;
        const c = item as Record<string, unknown>;
        return (
          typeof c.id === 'string' &&
          typeof c.title === 'string' &&
          c.title.trim().length > 0 &&
          typeof c.date === 'string' &&
          c.date.length > 0 &&
          typeof c.startTime === 'string' &&
          typeof c.endTime === 'string' &&
          isValidPriority(c.priority) &&
          typeof c.completed === 'boolean'
        );
      })
      .map((item) => ({
        ...item,
        subject:
          typeof item.subject === 'string' && item.subject.trim()
            ? item.subject
            : 'General',
        note: typeof item.note === 'string' ? item.note : '',
        createdAt:
          typeof item.createdAt === 'number' && Number.isFinite(item.createdAt)
            ? item.createdAt
            : 0,
      }));
  } catch {
    return [];
  }
}

/**
 * Saves study tasks to browser localStorage.
 */
export function saveTasksToStorage(tasks: StudyTask[]): void {
  try {
    window.localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasks));
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
}

/**
 * Loads exam countdown entries safely from browser localStorage.
 */
export function loadExamsFromStorage(): ExamItem[] {
  try {
    const raw = window.localStorage.getItem(EXAMS_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed
      .filter((item): item is ExamItem => {
        if (!item || typeof item !== 'object') return false;
        const c = item as Record<string, unknown>;
        return (
          typeof c.id === 'string' &&
          typeof c.subject === 'string' &&
          c.subject.trim().length > 0 &&
          typeof c.date === 'string' &&
          c.date.length > 0
        );
      })
      .map((item) => ({
        ...item,
        createdAt:
          typeof item.createdAt === 'number' && Number.isFinite(item.createdAt)
            ? item.createdAt
            : 0,
      }));
  } catch {
    return [];
  }
}

/**
 * Saves exam countdown entries to browser localStorage.
 */
export function saveExamsToStorage(exams: ExamItem[]): void {
  try {
    window.localStorage.setItem(EXAMS_STORAGE_KEY, JSON.stringify(exams));
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
}
