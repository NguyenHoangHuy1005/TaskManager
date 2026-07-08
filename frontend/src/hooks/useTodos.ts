import { useState, useEffect, useCallback, useRef } from 'react';
import toast from 'react-hot-toast';
import * as todoService from '../services/todo.service';
import type { Todo, TodoFilters, CreateTodoPayload, UpdateTodoPayload, TodoSummaryCounts } from '../types/todo.types';

const DEFAULT_FILTERS: TodoFilters = { search: '', status: 'all', deadlineDate: '' };
const PAGE_SIZE = 100; // fetch all so the calendar can display recurring tasks across dates

/**
 * Central state manager for all todo operations.
 */
export const useTodos = () => {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [filters, setFilters] = useState<TodoFilters>(DEFAULT_FILTERS);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: PAGE_SIZE,
    totalItems: 0,
    totalPages: 0,
    hasNextPage: false,
    hasPrevPage: false,
  });
  const [summary, setSummary] = useState<TodoSummaryCounts>({
    all: 0,
    active: 0,
    completed: 0,
    overdue: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ─── Fetch ──────────────────────────────────────────────────────────────────
  const loadTodos = useCallback(async (currentFilters: TodoFilters, page = 1) => {
    try {
      setIsLoading(true);
      const data = await todoService.fetchTodos(currentFilters, page, PAGE_SIZE);
      setTodos(data.items);
      setPagination(data.pagination);
      setSummary(data.summary);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to load todos');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    debounceTimer.current = setTimeout(() => {
      setPagination((prev) => ({ ...prev, page: 1 }));
      loadTodos(filters, 1);
    }, 300);
    return () => {
      if (debounceTimer.current) clearTimeout(debounceTimer.current);
    };
  }, [filters, loadTodos]);

  // ─── Setters ────────────────────────────────────────────────────────────────
  const setSearch = useCallback((search: string) => {
    setFilters((prev) => ({ ...prev, search }));
  }, []);

  const setStatus = useCallback((status: TodoFilters['status']) => {
    setFilters((prev) => ({ ...prev, status }));
  }, []);

  const setDeadlineDate = useCallback((deadlineDate: string) => {
    setFilters((prev) => ({ ...prev, deadlineDate }));
  }, []);

  // Always use a ref to hold the latest loadTodos/filters so callbacks never go stale
  const filtersRef = useRef(filters);
  useEffect(() => { filtersRef.current = filters; }, [filters]);

  const refresh = useCallback(
    () => loadTodos(filtersRef.current, 1),
    [loadTodos]
  );

  const goToPage = useCallback(async (page: number) => {
    if (page < 1 || page > pagination.totalPages || page === pagination.page) return;
    await loadTodos(filtersRef.current, page);
  }, [loadTodos, pagination.page, pagination.totalPages]);

  const nextPage = useCallback(async () => {
    await goToPage(pagination.page + 1);
  }, [goToPage, pagination.page]);

  const prevPage = useCallback(async () => {
    await goToPage(pagination.page - 1);
  }, [goToPage, pagination.page]);

  // ─── Create ─────────────────────────────────────────────────────────────────
  const addTodo = useCallback(async (payload: CreateTodoPayload): Promise<boolean> => {
    setIsSubmitting(true);
    try {
      await todoService.createTodo(payload);
      await refresh();
      toast.success('Todo created!');
      return true;
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to create todo');
      return false;
    } finally {
      setIsSubmitting(false);
    }
  }, [refresh]);

  // ─── Update ─────────────────────────────────────────────────────────────────
  const editTodo = useCallback(async (id: string, payload: UpdateTodoPayload): Promise<boolean> => {
    setIsSubmitting(true);
    try {
      await todoService.updateTodo(id, payload);
      await refresh();
      toast.success('Todo updated!');
      return true;
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to update todo');
      return false;
    } finally {
      setIsSubmitting(false);
    }
  }, [refresh]);

  const editTodoInstance = useCallback(
    async (id: string, date: string, payload: UpdateTodoPayload, mode: 'single' | 'forward' | 'all' = 'single'): Promise<boolean> => {
      setIsSubmitting(true);
      try {
        await todoService.updateTodoInstance(id, date, payload, mode);
        await refresh();
        toast.success('Đã cập nhật sự kiện!');
        return true;
      } catch (err) {
        toast.error(err instanceof Error ? err.message : 'Failed to update instance');
        return false;
      } finally {
        setIsSubmitting(false);
      }
    },
    [refresh]
  );

  // ─── Delete ─────────────────────────────────────────────────────────────────
  const removeTodo = useCallback(async (id: string): Promise<boolean> => {
    setIsSubmitting(true);
    try {
      await todoService.deleteTodo(id);
      await refresh();
      toast.success('Todo deleted');
      return true;
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to delete todo');
      return false;
    } finally {
      setIsSubmitting(false);
    }
  }, [refresh]);

  const removeTodoInstance = useCallback(async (id: string, date: string, mode: 'single' | 'forward' | 'all' = 'single'): Promise<boolean> => {
    setIsSubmitting(true);
    try {
      await todoService.deleteTodoInstance(id, date, mode);
      await refresh();
      toast.success('Đã xóa sự kiện!');
      return true;
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to delete instance');
      return false;
    } finally {
      setIsSubmitting(false);
    }
  }, [refresh]);

  // ─── Toggle ─────────────────────────────────────────────────────────────────
  const toggleTodo = useCallback(async (id: string): Promise<void> => {
    try {
      await todoService.toggleTodo(id);
      await refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to toggle todo');
    }
  }, [refresh]);

  const toggleTodoInstance = useCallback(async (id: string, date: string, currentStatus: boolean): Promise<void> => {
    try {
      await todoService.updateTodoInstance(id, date, { completed: !currentStatus }, 'single');
      await refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to toggle instance');
    }
  }, [refresh]);

  return {
    todos,
    filters,
    pagination,
    summary,
    isLoading,
    isSubmitting,
    setSearch,
    setStatus,
    setDeadlineDate,
    addTodo,
    editTodo,
    editTodoInstance,
    removeTodo,
    removeTodoInstance,
    toggleTodo,
    toggleTodoInstance,
    goToPage,
    nextPage,
    prevPage,
    refresh,
  };
};
