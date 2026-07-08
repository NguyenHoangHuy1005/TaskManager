import { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { Todo } from '../../types/todo.types';
import { HiX, HiPencil, HiTrash, HiCalendar, HiCheckCircle } from 'react-icons/hi';
import { format } from 'date-fns';
import { getTodoTimeProps } from './CalendarUtils';

interface TaskPopoverProps {
  todo: Todo | null;
  position: { x: number; y: number } | null;
  date?: Date | null;
  onClose: () => void;
  onEdit: (todo: Todo, date?: Date) => void;
  onDelete: (todo: Todo, date?: Date) => void;
  onToggle?: (todo: Todo, date?: Date) => void;
}

export default function TaskPopover({ todo, position, date, onClose, onEdit, onDelete, onToggle }: TaskPopoverProps) {
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    
    // Slight delay to prevent immediate close from the open click event
    setTimeout(() => document.addEventListener('click', handleClickOutside), 10);
    return () => document.removeEventListener('click', handleClickOutside);
  }, [onClose]);

  if (!todo || !position) return null;

  // Ensure popover stays in viewport
  const popoverWidth = 320;
  const popoverHeight = 250;
  let left = position.x;
  let top = position.y;
  
  if (typeof window !== 'undefined') {
    if (left + popoverWidth > window.innerWidth) left = window.innerWidth - popoverWidth - 20;
    if (top + popoverHeight > window.innerHeight) top = window.innerHeight - popoverHeight - 20;
  }

  let timeDisplay = 'No deadline';
  if (todo.deadline) {
    const { dateObj, durationHours } = getTodoTimeProps(todo);
    const endDateObj = new Date(dateObj.getTime() + durationHours * 60 * 60 * 1000);
    timeDisplay = `${format(dateObj, 'PP')}, ${format(dateObj, 'p')} - ${format(endDateObj, 'p')}`;
  }

  return (
    <AnimatePresence>
      <motion.div
        ref={popoverRef}
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        transition={{ duration: 0.15 }}
        style={{ left, top }}
        className="todo-popover fixed z-[9999] w-80 bg-[var(--bg-card)] border border-[var(--border)] rounded-lg shadow-2xl overflow-hidden flex flex-col"
        onClick={(e: any) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-3 border-b border-[var(--border)] bg-[var(--bg-secondary)]">
          <div className="flex items-center gap-2">
            <button onClick={() => { onEdit(todo, date || undefined); onClose(); }} className="p-1.5 hover:bg-[var(--border)] rounded text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors">
              <HiPencil className="w-4 h-4" />
            </button>
            <button onClick={() => { onDelete(todo, date || undefined); onClose(); }} className="p-1.5 hover:bg-[var(--danger)]/20 rounded text-[var(--text-muted)] hover:text-[var(--danger)] transition-colors">
              <HiTrash className="w-4 h-4" />
            </button>
          </div>
          <button onClick={onClose} className="p-1.5 hover:bg-[var(--border)] rounded text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors">
            <HiX className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 flex flex-col gap-3">
          <h3 className="text-lg font-bold leading-tight">{todo.title}</h3>
          
          <div className="flex flex-col gap-2 text-sm text-[var(--text-primary)] opacity-90">
            <div className="flex items-center gap-2">
              <HiCalendar className="w-4 h-4" />
              <span>{timeDisplay}</span>
            </div>
            
            <div className="flex items-center gap-2">
              <HiCheckCircle className="w-4 h-4" />
              <span>{todo.completed ? 'Completed' : 'Active'}</span>
            </div>
          </div>
          
          {todo.description && (
            <div className="mt-2 pt-3 border-t border-[var(--border)] text-sm">
              <p className="whitespace-pre-wrap opacity-90">{todo.description.replace(/\n*\s*\[duration:[\d.]+\]/g, '')}</p>
            </div>
          )}
          <div className="mt-2 pt-3 border-t border-[var(--border)]">
            <button 
              onClick={() => { onToggle?.(todo, date || undefined); onClose(); }} 
              className={`w-full py-2 rounded-md font-medium text-sm transition-colors flex items-center justify-center gap-2 ${
                todo.completed 
                  ? 'bg-[var(--bg-secondary)] text-[var(--text-primary)] hover:bg-[var(--border)]' 
                  : 'bg-[var(--success)] text-white hover:bg-[var(--success)]/90'
              }`}
            >
              <HiCheckCircle className="w-5 h-5" />
              {todo.completed ? 'Mark as Undone' : 'Mark as Done'}
            </button>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
