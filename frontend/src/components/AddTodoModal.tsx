import { useEffect, useRef, useState } from 'react';
import { useForm, type Resolver } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { CreateTodoPayload } from '../types/todo.types';
import ModalShell from './ModalShell';
import TodoFormFields from './TodoFormFields';
import { todoCreateFormSchema, type TodoCreateFormValues } from '../utils/todo.schemas';

interface AddTodoModalProps {
  isOpen: boolean;
  selectedDate?: Date | null;
  onClose: () => void;
  onSubmit: (payload: CreateTodoPayload) => Promise<boolean>;
  isSubmitting: boolean;
}

const DEFAULT_COLOR = '#0ea5e9';

const defaultValues: TodoCreateFormValues = {
  title: '',
  description: '',
  deadline: '',
  recurrence: 'none',
};

export default function AddTodoModal({
  isOpen,
  selectedDate,
  onClose,
  onSubmit,
  isSubmitting,
}: AddTodoModalProps) {
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting: formIsSubmitting },
  } = useForm<TodoCreateFormValues>({
    resolver: zodResolver(todoCreateFormSchema) as Resolver<TodoCreateFormValues>,
    defaultValues,
    shouldFocusError: false, // Prevents React Hook Form from auto-scrolling to error fields and causing the page to jump
  });
  const submitLockRef = useRef(false);

  // Color is managed outside RHF to avoid union-type binding issues
  const [color, setColor] = useState(DEFAULT_COLOR);

  useEffect(() => {
    if (isOpen) {
      setColor(DEFAULT_COLOR);
      if (selectedDate) {
        const sh = selectedDate.getHours();
        const startString = `${sh.toString().padStart(2, '0')}:00`;
        const eh = (sh + 1) % 24;
        const endString = `${eh.toString().padStart(2, '0')}:00`;
        const y = selectedDate.getFullYear();
        const m = (selectedDate.getMonth() + 1).toString().padStart(2, '0');
        const d = selectedDate.getDate().toString().padStart(2, '0');
        reset({ ...defaultValues, deadline: `${y}-${m}-${d}`, startTime: startString, endTime: endString });
      } else {
        reset(defaultValues);
      }
    }
  }, [isOpen, selectedDate, reset]);

  const submit = handleSubmit(async (values) => {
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
          // Default to midnight (all day task) if no time chosen
          d.setHours(0, 0, 0, 0);
        }
        finalDeadline = d.toISOString();
      }

      const success = await onSubmit({
        title: values.title.trim(),
        description: finalDescription || undefined,
        color,
        deadline: finalDeadline,
        recurrence: values.recurrence,
      });

      if (success) {
        reset(defaultValues);
        setColor(DEFAULT_COLOR);
      }
    } finally {
      submitLockRef.current = false;
    }
  });

  if (!isOpen) return null;

  return (
    <ModalShell
      title="Add Todo"
      description="Create a new task and keep your list moving."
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
          isDeadlineRequired
          selectedDateForLabels={selectedDate || new Date()}
        />

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button type="button" className="btn btn-ghost" onClick={onClose} disabled={isSubmitting || formIsSubmitting || submitLockRef.current}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={isSubmitting || formIsSubmitting || submitLockRef.current}>
            {isSubmitting || formIsSubmitting || submitLockRef.current ? 'Saving...' : 'Create Todo'}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}