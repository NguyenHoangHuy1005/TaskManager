import { useState, useEffect, useRef } from 'react';
import { useTodos } from '../hooks/useTodos';
import type { Todo } from '../types/todo.types';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import AddTodoModal from '../components/AddTodoModal';
import EditTodoModal from '../components/EditTodoModal';
import DeleteConfirmDialog from '../components/DeleteConfirmDialog';
import RecurrencePromptDialog from '../components/RecurrencePromptDialog';
import TaskListSidebar from '../components/calendar/TaskListSidebar';
import type { RecurrenceMode } from '../components/RecurrencePromptDialog';
import { CalendarProvider, useCalendar } from '../components/calendar/CalendarContext';
import CalendarToolbar from '../components/calendar/CalendarToolbar';
import DayView from '../components/calendar/DayView';
import WeekView from '../components/calendar/WeekView';
import MonthView from '../components/calendar/MonthView';
import YearView from '../components/calendar/YearView';
import TaskPopover from '../components/calendar/TaskPopover';

/** Format a Date to a YYYY-MM-DD string (local time) */
const toDateStr = (d: Date): string =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

function CalendarContent() {
  const {
    todos,
    filters,
    summary,
    isLoading,
    isSubmitting,
    setSearch,
    setStatus,
    addTodo,
    editTodo,
    editTodoInstance,
    removeTodo,
    removeTodoInstance,
    toggleTodo,
    toggleTodoInstance,
  } = useTodos();

  const { view } = useCalendar();

  // ── UI state ────────────────────────────────────────────────────────────────
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  // Editing a non-recurring task
  const [editingTodo, setEditingTodo] = useState<Todo | null>(null);
  const [editingDate, setEditingDate] = useState<Date | null>(null);

  // Deleting a non-recurring task
  const [deletingTodo, setDeletingTodo] = useState<Todo | null>(null);

  // Popover
  const [selectedTask, setSelectedTask] = useState<Todo | null>(null);
  const [selectedTaskDate, setSelectedTaskDate] = useState<Date | null>(null);
  const [popoverPosition, setPopoverPosition] = useState<{ x: number; y: number } | null>(null);

  // Recurrence prompt — stores pending action in refs to avoid stale closures
  const [recurrencePrompt, setRecurrencePrompt] = useState<{
    isOpen: boolean;
    action: 'edit' | 'delete';
    todo: Todo | null;
  }>({ isOpen: false, action: 'edit', todo: null });

  const pendingDateRef = useRef<Date | null>(null);
  const pendingPayloadRef = useRef<Parameters<typeof editTodo>[1] | null>(null);

  const hasFilters = filters.search !== '' || filters.status !== 'all';

  // ── Handlers ─────────────────────────────────────────────────────────────────

  const handleAddTodo = async (payload: Parameters<typeof addTodo>[0]): Promise<boolean> => {
    const ok = await addTodo(payload);
    if (ok) setIsAddOpen(false);
    return ok;
  };

  /**
   * Called by EditTodoModal when the user presses "Save".
   * If the task is recurring we intercept and show the recurrence prompt instead.
   */
  const handleEditSubmit = async (id: string, payload: Parameters<typeof editTodo>[1]): Promise<boolean> => {
    const todo = editingTodo;

    if (todo && todo.recurrence && todo.recurrence !== 'none') {
      // Store the payload and open the recurrence prompt
      pendingPayloadRef.current = payload;
      pendingDateRef.current = editingDate;
      setEditingTodo(null);
      setEditingDate(null);
      setRecurrencePrompt({ isOpen: true, action: 'edit', todo });
      return true; // unblock the modal submit lock
    }

    // Non-recurring: update directly
    const ok = await editTodo(id, payload);
    if (ok) {
      setEditingTodo(null);
      setEditingDate(null);
    }
    return ok;
  };

  /**
   * Called by DeleteConfirmDialog for non-recurring tasks.
   */
  const handleDeleteConfirm = async (id: string): Promise<boolean> => {
    const ok = await removeTodo(id);
    if (ok) setDeletingTodo(null);
    return ok;
  };

  /**
   * Called when user picks a recurrence mode in the prompt dialog.
   */
  const handleRecurrenceConfirm = async (mode: RecurrenceMode) => {
    const { action, todo } = recurrencePrompt;
    if (!todo) return;

    const date = pendingDateRef.current;
    const dateStr = date ? toDateStr(date) : toDateStr(new Date());

    if (action === 'edit') {
      const payload = pendingPayloadRef.current;
      if (!payload) return;

      if (mode === 'all') {
        await editTodo(todo._id, payload);
      } else {
        await editTodoInstance(todo._id, dateStr, payload, mode);
      }
    } else {
      // action === 'delete'
      if (mode === 'all') {
        await removeTodo(todo._id);
      } else {
        await removeTodoInstance(todo._id, dateStr, mode);
      }
    }

    // Clean up
    setRecurrencePrompt({ isOpen: false, action: 'edit', todo: null });
    pendingDateRef.current = null;
    pendingPayloadRef.current = null;
  };

  const handleTaskClick = (todo: Todo, e: React.MouseEvent, date: Date) => {
    e.stopPropagation();
    setPopoverPosition({ x: e.clientX + 12, y: Math.max(20, e.clientY - 60) });
    setSelectedTask(todo);
    setSelectedTaskDate(date);
  };

  const handleEmptyClick = (date: Date) => {
    setSelectedDate(date);
    setIsAddOpen(true);
  };

  const closePopover = () => {
    setSelectedTask(null);
    setSelectedTaskDate(null);
    setPopoverPosition(null);
  };

  const handleToggleTodo = (t: Todo, d: Date) => {
    if (t.recurrence && t.recurrence !== 'none') {
      toggleTodoInstance(t._id, toDateStr(d), t.completed);
    } else {
      toggleTodo(t._id);
    }
  };

  // Close popover on scroll
  useEffect(() => {
    const onScroll = (e: Event) => {
      const target = e.target as HTMLElement;
      if (target?.closest && target.closest('.todo-popover')) return;
      if (selectedTask) closePopover();
    };
    window.addEventListener('scroll', onScroll, true);
    return () => window.removeEventListener('scroll', onScroll, true);
  }, [selectedTask]);

  // ── Render ───────────────────────────────────────────────────────────────────
  return (
    <div className="flex flex-1 gap-6 h-[calc(100vh-100px)] min-h-0">
      {/* ── Main Calendar Area ── */}
      <div className="flex flex-col flex-1 gap-4 min-w-0">
        <CalendarToolbar
          onAddTodo={() => { setSelectedDate(null); setIsAddOpen(true); }}
          searchValue={filters.search}
          onSearchChange={setSearch}
          filterStatus={filters.status}
          onFilterStatusChange={setStatus}
          counts={summary}
        />

        <div className="relative flex-1 overflow-hidden flex flex-col min-h-0 bg-[var(--bg-card)] rounded-lg border border-[var(--border)] shadow-sm">
          {isLoading && todos.length === 0 ? (
            <div className="py-20 flex justify-center">
              <LoadingSpinner size="lg" text="Loading calendar..." />
            </div>
          ) : todos.length === 0 && hasFilters ? (
            <EmptyState hasFilters={true} onClearFilters={() => { setSearch(''); setStatus('all'); }} />
          ) : (
            <>
            {view === 'day'   && <DayView   todos={todos} onTaskClick={handleTaskClick} onToggleTodo={handleToggleTodo} onEmptyClick={handleEmptyClick} />}
            {view === 'week'  && <WeekView  todos={todos} onTaskClick={handleTaskClick} onToggleTodo={handleToggleTodo} onEmptyClick={handleEmptyClick} />}
            {view === 'month' && <MonthView todos={todos} onTaskClick={handleTaskClick} onToggleTodo={handleToggleTodo} onEmptyClick={handleEmptyClick} />}
            {view === 'year'  && <YearView />}
            </>
          )}
        </div>
      </div>

      {/* ── Fixed Task Sidebar ── */}
      <TaskListSidebar
        todos={todos}
        onClose={() => {}} // User wants it fixed, we can hide the close button in the component next
        onAddTodo={() => { setSelectedDate(null); setIsAddOpen(true); }}
        onToggleTodo={handleToggleTodo}
        onTaskClick={handleTaskClick}
      />

      {/* ── Task Popover ── */}
      <TaskPopover
        todo={selectedTask}
        date={selectedTaskDate}
        position={popoverPosition}
        onClose={closePopover}
        onEdit={(t, d) => {
          closePopover();
          setEditingTodo(t);
          setEditingDate(d || null);
        }}
        onDelete={(t, d) => {
          closePopover();
          if (t.recurrence && t.recurrence !== 'none') {
            // Recurring: show recurrence prompt
            pendingDateRef.current = d || null;
            pendingPayloadRef.current = null;
            setRecurrencePrompt({ isOpen: true, action: 'delete', todo: t });
          } else {
            // Non-recurring: show simple confirm dialog
            setDeletingTodo(t);
          }
        }}
        onToggle={(t, d) => {
          closePopover();
          if (t.recurrence && t.recurrence !== 'none' && d) {
            toggleTodoInstance(t._id, toDateStr(new Date(d)), t.completed);
          } else {
            toggleTodo(t._id);
          }
        }}
      />

      {/* ── Add Modal ── */}
      <AddTodoModal
        isOpen={isAddOpen}
        selectedDate={selectedDate}
        onClose={() => setIsAddOpen(false)}
        onSubmit={handleAddTodo}
        isSubmitting={isSubmitting}
      />

      {/* ── Edit Modal ── */}
      <EditTodoModal
        todo={editingTodo}
        selectedDate={editingDate}
        onClose={() => { setEditingTodo(null); setEditingDate(null); }}
        onSubmit={handleEditSubmit}
        isSubmitting={isSubmitting}
      />

      {/* ── Delete Confirm (non-recurring only) ── */}
      <DeleteConfirmDialog
        todo={deletingTodo}
        date={null}
        onClose={() => setDeletingTodo(null)}
        onConfirm={handleDeleteConfirm}
        isSubmitting={isSubmitting}
      />

      {/* ── Recurrence Prompt (for edit and delete of recurring tasks) ── */}
      <RecurrencePromptDialog
        isOpen={recurrencePrompt.isOpen}
        todo={recurrencePrompt.todo}
        action={recurrencePrompt.action}
        onClose={() => {
          setRecurrencePrompt({ isOpen: false, action: 'edit', todo: null });
          pendingDateRef.current = null;
          pendingPayloadRef.current = null;
        }}
        onConfirm={handleRecurrenceConfirm}
      />
    </div>
  );
}

export default function HomePage() {
  return (
    <CalendarProvider>
      <CalendarContent />
    </CalendarProvider>
  );
}
