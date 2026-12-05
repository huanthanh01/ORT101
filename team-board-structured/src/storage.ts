export type TaskStatus = 'todo' | 'doing' | 'done';

export interface Task {
  id: string;
  title: string;
  assignee?: string;
  status: TaskStatus;
  createdAt: string;
}

export const MAX_TITLE_LENGTH = 80;
const STORAGE_KEY = 'team-board-tasks';

const VALID_STATUSES: ReadonlySet<string> = new Set(['todo', 'doing', 'done']);

const INITIAL_TASKS: Task[] = [
  {
    id: 'seed-1',
    title: 'Write PRD draft',
    assignee: 'Lan',
    status: 'todo',
    createdAt: new Date().toISOString(),
  },
];

function isValidTask(item: unknown): item is Task {
  if (typeof item !== 'object' || item === null) return false;
  const candidate = item as Record<string, unknown>;
  return (
    typeof candidate.id === 'string' &&
    typeof candidate.title === 'string' &&
    candidate.title.trim().length > 0 &&
    candidate.title.trim().length <= MAX_TITLE_LENGTH &&
    (candidate.assignee === undefined || typeof candidate.assignee === 'string') &&
    typeof candidate.status === 'string' &&
    VALID_STATUSES.has(candidate.status) &&
    typeof candidate.createdAt === 'string'
  );
}

export function loadTasks(): Task[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      saveTasks(INITIAL_TASKS);
      return INITIAL_TASKS;
    }
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidTask);
  } catch {
    return [];
  }
}

export function saveTasks(tasks: Task[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (err) {
    console.error('Failed to save tasks to localStorage:', err);
  }
}
