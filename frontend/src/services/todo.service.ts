import apiClient from '../api/axios';
import type {
  Todo,
  PaginatedTodoResponse,
  CreateTodoPayload,
  UpdateTodoPayload,
  ApiResponse,
  TodoFilters,
} from '../types/todo.types';

// ─── GET all todos (with optional filters) ────────────────────────────────────
export const fetchTodos = async (
  filters: Partial<TodoFilters> = {},
  page = 1,
  limit = 10
): Promise<PaginatedTodoResponse> => {
  const params: Record<string, string> = {};

  if (filters.search?.trim()) params.search = filters.search.trim();
  if (filters.status && filters.status !== 'all') params.status = filters.status;
  // Removed priority
  if (filters.deadlineDate) params.deadlineDate = filters.deadlineDate;
  params.page = String(page);
  params.limit = String(limit);

  const { data } = await apiClient.get<ApiResponse<PaginatedTodoResponse>>('/todos', { params });
  return data.data ?? {
    items: [],
    pagination: { page, limit, totalItems: 0, totalPages: 0, hasNextPage: false, hasPrevPage: page > 1 },
    summary: { all: 0, active: 0, completed: 0, overdue: 0 },
  };
};

// ─── POST create todo ─────────────────────────────────────────────────────────
export const createTodo = async (payload: CreateTodoPayload): Promise<Todo> => {
  const { data } = await apiClient.post<ApiResponse<Todo>>('/todos', payload);
  return data.data!;
};

// ─── PUT update todo ──────────────────────────────────────────────────────────
export const updateTodo = async (
  id: string,
  payload: UpdateTodoPayload
): Promise<Todo> => {
  const { data } = await apiClient.put<ApiResponse<Todo>>(`/todos/${id}`, payload);
  return data.data!;
};

// ─── DELETE todo ──────────────────────────────────────────────────────────────
export const deleteTodo = async (id: string): Promise<void> => {
  await apiClient.delete(`/todos/${id}`);
};

export const deleteTodoInstance = async (id: string, date: string, mode: 'single' | 'forward' | 'all' = 'single'): Promise<void> => {
  await apiClient.delete<ApiResponse<unknown>>(`/todos/${id}/instance`, { data: { date, mode } });
};

// ─── PATCH toggle completed ───────────────────────────────────────────────────
export const toggleTodo = async (id: string): Promise<Todo> => {
  const { data } = await apiClient.patch<ApiResponse<Todo>>(`/todos/${id}/toggle`);
  return data.data!;
};

export const updateTodoInstance = async (id: string, date: string, payload: UpdateTodoPayload, mode: 'single' | 'forward' | 'all' = 'single'): Promise<Todo> => {
  const { data } = await apiClient.post<ApiResponse<Todo>>(`/todos/${id}/instance`, { date, mode, ...payload });
  return data.data!;
};
