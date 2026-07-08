import { HiOutlinePencil, HiOutlineTrash } from 'react-icons/hi';
import { RiCheckboxCircleFill, RiCheckboxBlankCircleLine } from 'react-icons/ri';
import type { Todo } from '../types/todo.types';
import { cn } from '../utils/cn';

// Priority constants removed

const isOverdue = (todo: Todo): boolean => {
  if (todo.completed || !todo.deadline) {
    return false;
  }

  return todo.deadline.slice(0, 10) < new Date().toISOString().slice(0, 10);
};

const OVERDUE_STYLE = {
  background: 'rgba(239, 68, 68, 0.12)',
  color: 'var(--danger)',
  borderColor: 'rgba(239, 68, 68, 0.25)',
};

interface TodoCardProps {
  todo: Todo;
  onToggle: (id: string) => void;
  onEdit: (todo: Todo) => void;
  onDelete: (todo: Todo) => void;
  isSubmitting?: boolean;
}

export default function TodoCard({
  todo,
  onToggle,
  onEdit,
  onDelete,
  isSubmitting = false,
}: TodoCardProps) {
  const formattedDate = new Date(todo.createdAt).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const formattedDeadline = todo.deadline
    ? new Date(todo.deadline).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : null;
  const overdue = isOverdue(todo);

  return (
    <div
      className={cn(
        'card p-5 group animate-todo-enter',
        todo.completed && 'opacity-70'
      )}
    >
      <div className="flex items-start gap-4">
        {/* ── Toggle Button ───────────────────────────────────────────────── */}
        <div className="group relative flex-shrink-0">
          <button
            onClick={() => onToggle(todo._id)}
            disabled={isSubmitting}
            className="mt-0.5 flex-shrink-0 transition-transform duration-200 hover:scale-110 disabled:opacity-50"
            aria-label={todo.completed ? 'Mark as active' : 'Mark as completed'}
          >
            {todo.completed ? (
              <RiCheckboxCircleFill
                className="w-6 h-6"
                style={{ color: 'var(--success)' }}
              />
            ) : (
              <RiCheckboxBlankCircleLine
                className="w-6 h-6 transition-colors"
                style={{ color: 'var(--text-muted)' }}
              />
            )}
          </button>

          <span
            className={cn(
              'pointer-events-none absolute left-1/2 top-full z-20 mt-2 -translate-x-1/2 whitespace-nowrap rounded-md border border-[var(--border)] bg-[var(--bg-modal)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-primary)] shadow-lg',
              'opacity-0 translate-y-1 transition-all duration-150 group-hover:opacity-100 group-hover:translate-y-0 group-focus-within:opacity-100 group-focus-within:translate-y-0'
            )}
          >
            {todo.completed ? 'Mark as active' : 'Mark as completed'}
          </span>
        </div>

        {/* ── Content ─────────────────────────────────────────────────────── */}
        <div className="flex-1 min-w-0">
          {/* Title + Badge */}
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <h3
              className={cn(
                'font-semibold text-base leading-snug truncate transition-colors',
                todo.completed
                  ? 'line-through text-[var(--text-muted)]'
                  : 'text-[var(--text-primary)]'
              )}
            >
              {todo.title}
            </h3>
            <span
              className={cn(
                'badge flex-shrink-0',
                todo.completed ? 'badge-completed' : overdue ? 'badge-overdue' : 'badge-active'
              )}
            >
              {todo.completed ? 'Done' : overdue ? 'Overdue' : 'Active'}
            </span>
            <span
              className="badge flex-shrink-0"
              style={{
                background: todo.color,
                color: '#fff',
                border: `1px solid ${todo.color}`,
              }}
            >
              Color
            </span>
            {overdue ? (
              <span
                className="badge badge-overdue flex-shrink-0"
                style={{
                  background: OVERDUE_STYLE.background,
                  color: OVERDUE_STYLE.color,
                  border: `1px solid ${OVERDUE_STYLE.borderColor}`,
                }}
              >
                Past due
              </span>
            ) : null}
          </div>

          {/* Description */}
          {todo.description && (
            <p className="text-sm text-[var(--text-secondary)] line-clamp-2 mb-2">
              {todo.description}
            </p>
          )}

          {/* Date */}
          <p className="text-xs text-[var(--text-muted)]">
            Created {formattedDate}
          </p>
          {formattedDeadline ? (
            <p className="text-xs text-[var(--text-muted)] mt-1">
              Deadline {formattedDeadline}
            </p>
          ) : null}
        </div>

        {/* ── Action Buttons ───────────────────────────────────────────────── */}
        <div
          className={cn(
            'flex items-center gap-1 flex-shrink-0',
            'opacity-0 group-hover:opacity-100 transition-opacity duration-200'
          )}
        >
          {/* Edit */}
          <button
            onClick={() => onEdit(todo)}
            disabled={isSubmitting}
            className="btn btn-icon btn-ghost"
            aria-label="Edit todo"
            title="Edit"
          >
            <HiOutlinePencil
              className="w-4 h-4"
              style={{ color: 'var(--accent)' }}
            />
          </button>

          {/* Delete */}
          <button
            onClick={() => onDelete(todo)}
            disabled={isSubmitting}
            className="btn btn-icon btn-ghost"
            aria-label="Delete todo"
            title="Delete"
          >
            <HiOutlineTrash
              className="w-4 h-4"
              style={{ color: 'var(--danger)' }}
            />
          </button>
        </div>
      </div>
    </div>
  );
}
