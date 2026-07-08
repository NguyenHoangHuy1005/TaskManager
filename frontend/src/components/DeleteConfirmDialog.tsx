import type { Todo } from '../types/todo.types';
import ModalShell from './ModalShell';

interface DeleteConfirmDialogProps {
  todo: Todo | null;
  onClose: () => void;
  onConfirm: (id: string) => Promise<boolean>;
  isSubmitting: boolean;
}

export default function DeleteConfirmDialog({
  todo,
  onClose,
  onConfirm,
  isSubmitting,
}: DeleteConfirmDialogProps) {
  if (!todo) {
    return null;
  }

  const handleConfirm = async () => {
    const success = await onConfirm(todo._id);
    if (success) {
      onClose();
    }
  };

  return (
    <ModalShell
      title="Delete Todo"
      description="This action cannot be undone."
      onClose={onClose}
      className="max-w-[420px]"
    >
      <div className="space-y-6">
        <div className="rounded-xl border p-4" style={{ borderColor: 'var(--border)', background: 'var(--bg-input)' }}>
          <p className="text-sm font-medium text-[var(--text-primary)]">{todo.title}</p>
          {todo.description ? (
            <p className="mt-1 text-sm text-[var(--text-secondary)] line-clamp-3">{todo.description}</p>
          ) : null}
        </div>

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button type="button" className="btn btn-ghost" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </button>
          <button type="button" className="btn btn-danger" onClick={handleConfirm} disabled={isSubmitting}>
            {isSubmitting ? 'Deleting...' : 'Delete Todo'}
          </button>
        </div>
      </div>
    </ModalShell>
  );
}