// ─── Core Todo Entity ──────────────────────────────────────────────────────────
export interface Todo {
  _id: string;
  title: string;
  description: string;
  completed: boolean;
  color: string;
  deadline: string | null;
  recurrence: string;
  exceptionDates: string[];
  recurrenceEndDate: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface TodoPagination {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface TodoSummaryCounts {
  all: number;
  active: number;
  completed: number;
  overdue: number;
}

export interface PaginatedTodoResponse {
  items: Todo[];
  pagination: TodoPagination;
  summary: TodoSummaryCounts;
}

// ─── Request Payloads ─────────────────────────────────────────────────────────
export interface CreateTodoPayload {
  title: string;
  description?: string;
  color?: string;
  deadline?: string | null;
  recurrence?: string;
}

export interface UpdateTodoPayload {
  title?: string;
  description?: string;
  completed?: boolean;
  color?: string;
  deadline?: string | null;
  recurrence?: string;
}

// ─── Filter & Search ──────────────────────────────────────────────────────────
export type TodoStatus = 'all' | 'active' | 'completed' | 'overdue';

export interface TodoFilters {
  search: string;
  status: TodoStatus;
  deadlineDate: string;
}

// ─── API Response Envelope ────────────────────────────────────────────────────
export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
}
