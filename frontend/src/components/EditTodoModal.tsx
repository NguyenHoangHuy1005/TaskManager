import { useEffect, useRef, useState } from 'react';
import { useForm, type Resolver } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { Todo } from '../types/todo.types';
import ModalShell from './ModalShell';
import TodoFormFields from './TodoFormFields';
import { todoEditFormSchema, type TodoEditFormValues } from '../utils/todo.schemas';

interface EditTodoModalProps {
  todo: Todo | null;
  selectedDate?: Date | null;
  onClose: () => void;
  onSubmit: (id: string, payload: { title: string; description?: string; color?: string; deadline?: string | null; recurrence?: string }) => Promise<boolean>;
  isSubmitting: boolean;
}

const DEFAULT_COLOR = '#0ea5e9';

const defaultValues: TodoEditFormValues = {
  title: '',
  description: '',
  deadline: '',
  recurrence: 'none',
};

export default function EditTodoModal({
  todo,
  selectedDate,
  onClose,
  onSubmit,
  isSubmitting,
}: EditTodoModalProps) {
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting: formIsSubmitting },
  } = useForm<TodoEditFormValues>({
    resolver: zodResolver(todoEditFormSchema) as Resolver<TodoEditFormValues>,
    defaultValues,
  });
  const submitLockRef = useRef(false);

  // Color is managed outside RHF to avoid union-type binding issues
  const [color, setColor] = useState(DEFAULT_COLOR);

  useEffect(() => {
    if (todo) {
      // Sync color from the existing todo
      setColor(todo.color || DEFAULT_COLOR);

      let desc = todo.description ?? '';
      let dur = 1;
      const match = desc.match(/\[duration:(\d+(?:\.\d+)?)\]/);
      if (match) {
        dur = parseFloat(match[1]);
        desc = desc.replace(/\n*\s*\[duration:[\d.]+\]/, '');
      }

      let st = '';
      let et = '';
      let dl = '';
      // For recurring instances, prefer selectedDate for the date part
      const baseDate = selectedDate || (todo.deadline ? new Date(todo.deadline) : null);
      if (todo.deadline) {
        const d = new Date(todo.deadline);
        st = `${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`;
        const endD = new Date(d.getTime() + dur * 60 * 60 * 1000);
        et = `${endD.getHours().toString().padStart(2, '0')}:${endD.getMinutes().toString().padStart(2, '0')}`;
      }
      if (baseDate) {
        const y = baseDate.getFullYear();
        const m = (baseDate.getMonth() + 1).toString().padStart(2, '0');
        const date = baseDate.getDate().toString().padStart(2, '0');
        dl = `${y}-${m}-${date}`;
      }

      reset({
        title: todo.title,
        description: desc,
        deadline: dl,
        startTime: st,
        endTime: et,
        recurrence: (todo.recurrence as any) || 'none',
      });
    }
  }, [todo, selectedDate, reset]);

  const submit = handleSubmit(async (values) => {
    if (!todo) return;
    if (submitLockRef.current) return;
    submitLockRef.current = true;

    try {
      let finalDescription = values.description.trim();
      let durationHours = 1;
      if (values.startTime && values.endTime) {
        const [sh, sm] = values.startTime.split(':').map(Number);
        const [eh, em] = values.endTime.split(':').map(Number);
        durationHours = (eh + em / 60) - (sh + sm / 60);
        if (durationHours <= 0) durationHours += 24;
      }
      if (durationHours !== 1) {
        finalDescription = finalDescription
          ? `${finalDescription}\n\n[duration:${durationHours.toFixed(2)}]`
          : `[duration:${durationHours.toFixed(2)}]`;
      }

      let finalDeadline: string | null = null;
      if (values.deadline) {
        const [year, month, day] = values.deadline.split('-').map(Number);
        const d = new Date(year, month - 1, day);
        if (values.startTime) {
          // User explicitly picked a time — use it exactly (even 00:00)
          const [h, m] = values.startTime.split(':').map(Number);
          d.setHours(h, m, 0, 0);
        } else {
          // No time chosen — default to 09:00 so it displays sensibly on the calendar
          d.setHours(9, 0, 0, 0);
        }
        finalDeadline = d.toISOString();
      }

      const success = await onSubmit(todo._id, {
        title: values.title.trim(),
        description: finalDescription || undefined,
        color,
        deadline: finalDeadline,
        recurrence: values.recurrence,
      });

      if (success) onClose();
    } finally {
      submitLockRef.current = false;
    }
  });

  if (!todo) return null;

  return (
    <ModalShell
      title="Edit Todo"
      description="Update the details of an existing task."
      onClose={onClose}
    >
      <form className="space-y-6" onSubmit={submit}>
        <TodoFormFields
          register={register}
          control={control}
          errors={errors}
          color={color}
          onColorChange={setColor}
          disabled={isSubmitting || formIsSubmitting || submitLockRef.current}
          selectedDateForLabels={todo?.deadline ? new Date(todo.deadline) : new Date()}
        />

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button type="button" className="btn btn-ghost" onClick={onClose} disabled={isSubmitting || formIsSubmitting || submitLockRef.current}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={isSubmitting || formIsSubmitting || submitLockRef.current}>
            {isSubmitting || formIsSubmitting || submitLockRef.current ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}