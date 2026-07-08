import { Document } from 'mongoose';

// ─── Core Todo Shape ─────────────────────────────────────────────────────────

// Priority replaced by color

export interface ITodo extends Document {
  title: string;
  description?: string;
  completed: boolean;
  color: string;
  deadline: Date | null;
  recurrence: string;
  exceptionDates: string[];
  recurrenceEndDate: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

// ─── Request Payloads ─────────────────────────────────────────────────────────

export interface CreateTodoDto {
  title: string;
  description?: string;
  color?: string;
  deadline?: Date | null;  // optional — recurring tasks may not have a fixed date
  recurrence?: string;
}

export interface UpdateTodoDto {
  title?: string;
  description?: string;
  completed?: boolean;
  color?: string;
  deadline?: Date | null;
  recurrence?: string;
}

// ─── Query Parameters ─────────────────────────────────────────────────────────

export type TodoStatus = 'all' | 'active' | 'completed' | 'overdue';
// Priority filter removed

export interface TodoQueryParams {
  search?: string;
  status?: TodoStatus;
  color?: string;
  deadlineDate?: string;
  page?: number;
  limit?: number;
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
  items: ITodo[];
  pagination: TodoPagination;
  summary: TodoSummaryCounts;
}

// ─── API Response Envelope ────────────────────────────────────────────────────

export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
}
