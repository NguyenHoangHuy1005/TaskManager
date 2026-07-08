import { useWatch, type Control, type FieldErrors, type UseFormRegister } from 'react-hook-form';
import type { TodoCreateFormValues, TodoEditFormValues } from '../utils/todo.schemas';
import { format } from 'date-fns';
import { vi } from 'date-fns/locale';

export const COLOR_PALETTE = [
  '#ef4444', '#f97316', '#f59e0b', '#eab308', '#84cc16', '#22c55e', '#10b981', '#14b8a6',
  '#06b6d4', '#0ea5e9', '#3b82f6', '#6366f1', '#8b5cf6', '#a855f7', '#ec4899', '#f43f5e',
];

type TodoFormValues = TodoCreateFormValues | TodoEditFormValues;

interface TodoFormFieldsProps {
  register: UseFormRegister<TodoFormValues>;
  errors: FieldErrors<TodoFormValues>;
  control: Control<TodoFormValues>;
  /** Color is managed outside RHF to avoid union-type issues */
  color: string;
  onColorChange: (color: string) => void;
  disabled?: boolean;
  isDeadlineRequired?: boolean;
  selectedDateForLabels?: Date | null;
}

export default function TodoFormFields({
  register,
  errors,
  control,
  color,
  onColorChange,
  isDeadlineRequired = false,
  disabled = false,
  selectedDateForLabels,
}: TodoFormFieldsProps) {
  const descriptionValue = useWatch({ control, name: 'description' }) || '';

  return (
    <div className="space-y-4">
      {/* ── Title ── */}
      <div>
        <label htmlFor="todo-title" className="mb-1.5 block text-sm font-medium text-[var(--text-primary)]">
          Title *
        </label>
        <input
          id="todo-title"
          type="text"
          placeholder="Enter todo title"
          maxLength={99}
          className={`input ${errors.title ? 'error' : ''}`}
          disabled={disabled}
          {...register('title')}
          autoFocus
        />
        {errors.title?.message ? (
          <p className="mt-1 text-xs text-[var(--danger)]">{errors.title.message}</p>
        ) : null}
      </div>

      {/* ── Color Picker (fully controlled via props, no RHF) ── */}
      <div>
        <label className="mb-1.5 block text-sm font-medium text-[var(--text-primary)]">
          Color
        </label>
        <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-input)] p-3">
          <div className="flex flex-wrap gap-2">
            {COLOR_PALETTE.map((c) => (
              <button
                key={c}
                type="button"
                disabled={disabled}
                onClick={() => onColorChange(c)}
                title={c}
                style={{ backgroundColor: c }}
                className="relative h-7 w-7 rounded-full transition-transform hover:scale-110 focus:outline-none disabled:opacity-50"
              >
                {color === c && (
                  <span
                    className="pointer-events-none absolute inset-0 rounded-full"
                    style={{ boxShadow: `0 0 0 2.5px var(--bg-input), 0 0 0 4.5px ${c}` }}
                  />
                )}
              </button>
            ))}
          </div>
          {/* Preview */}
          <div className="mt-3 flex items-center gap-2">
            <span
              className="h-5 w-5 flex-shrink-0 rounded-full border border-white/20"
              style={{ backgroundColor: color }}
            />
            <span className="text-xs text-[var(--text-muted)]">Selected: {color}</span>
            {color !== '#0ea5e9' && (
              <button
                type="button"
                disabled={disabled}
                onClick={() => onColorChange('#0ea5e9')}
                className="ml-auto text-xs text-[var(--accent)] hover:underline"
              >
                Reset
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ── Description ── */}
      <div>
        <label htmlFor="todo-description" className="mb-1.5 block text-sm font-medium text-[var(--text-primary)]">
          Description
        </label>
        <textarea
          id="todo-description"
          rows={3}
          placeholder="Optional details"
          maxLength={500}
          className={`input resize-none ${errors.description ? 'error' : ''}`}
          disabled={disabled}
          {...register('description')}
        />
        <div className="mt-1 flex items-start justify-between gap-3">
          <p className="text-xs text-[var(--text-muted)]">{descriptionValue.length}/500</p>
          {errors.description?.message ? (
            <p className="text-xs text-[var(--danger)]">{errors.description.message}</p>
          ) : null}
        </div>
      </div>

      {/* ── Date ── */}
      <div>
        <label htmlFor="todo-deadline" className="mb-1.5 block text-sm font-medium text-[var(--text-primary)]">
          Date
        </label>
        <input
          id="todo-deadline"
          type="date"
          className={`input w-full ${errors.deadline ? 'error' : ''}`}
          disabled={disabled}
          {...register('deadline')}
        />
        {errors.deadline?.message ? (
          <p className="mt-1 text-xs text-[var(--danger)]">{errors.deadline.message}</p>
        ) : null}
      </div>

      {/* ── Start Time / End Time ── */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="todo-starttime" className="mb-1.5 block text-sm font-medium text-[var(--text-primary)]">
            Start Time
          </label>
          <input
            id="todo-starttime"
            type="time"
            className="input w-full"
            disabled={disabled}
            {...register('startTime')}
          />
        </div>
        <div>
          <label htmlFor="todo-endtime" className="mb-1.5 block text-sm font-medium text-[var(--text-primary)]">
            End Time
          </label>
          <input
            id="todo-endtime"
            type="time"
            className="input w-full"
            disabled={disabled}
            {...register('endTime')}
          />
        </div>
      </div>

      {/* ── Recurrence ── */}
      <div>
        <label htmlFor="todo-recurrence" className="mb-1.5 block text-sm font-medium text-[var(--text-primary)]">
          Lặp lại
        </label>
        <select
          id="todo-recurrence"
          className={`input w-full ${errors.recurrence ? 'error' : ''}`}
          disabled={disabled}
          {...register('recurrence')}
        >
          <option value="none">Không lặp lại</option>
          <option value="daily">Hàng ngày</option>
          <option value="weekly">
            {selectedDateForLabels ? `Hàng tuần vào ${format(selectedDateForLabels, 'EEEE', { locale: vi }).toLowerCase()}` : 'Hàng tuần'}
          </option>
          <option value="monthly">
            {selectedDateForLabels ? `Hàng tháng vào ngày ${format(selectedDateForLabels, 'd')}` : 'Hàng tháng'}
          </option>
          <option value="annually">
            {selectedDateForLabels ? `Hàng năm vào ngày ${format(selectedDateForLabels, 'd MMMM', { locale: vi })}` : 'Hàng năm'}
          </option>
          <option value="weekday">Mọi ngày trong tuần (từ thứ Hai tới thứ Sáu)</option>
        </select>
        {errors.recurrence?.message ? (
          <p className="mt-1 text-xs text-[var(--danger)]">{errors.recurrence.message}</p>
        ) : null}
      </div>
    </div>
  );
}