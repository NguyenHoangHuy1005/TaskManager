import { format, isSameDay } from 'date-fns';
import { useCalendar } from './CalendarContext';
import DayColumn, { HOUR_HEIGHT } from './DayColumn';
import type { Todo } from '../../types/todo.types';
import { getTodosForDay } from './CalendarUtils';

interface DayViewProps {
  todos: Todo[];
  onTaskClick: (todo: Todo, e: React.MouseEvent, date: Date) => void;
  onToggleTodo?: (todo: Todo, date: Date) => void;
  onEmptyClick?: (date: Date) => void;
}

export default function DayView({ todos, onTaskClick, onToggleTodo, onEmptyClick }: DayViewProps) {
  const { currentDate } = useCalendar();
  const dayTodos = getTodosForDay(todos, currentDate);
  const isToday = isSameDay(currentDate, new Date());

  return (
    <div className="flex flex-col h-[70vh] min-h-[600px] overflow-y-auto bg-[var(--bg-card)] rounded-lg border border-[var(--border)] shadow-sm">
      <div className="flex border-b border-[var(--border)] bg-[var(--bg-secondary)] sticky top-0 z-30">
        <div className="w-16 border-r border-[var(--border)] shrink-0" />
        <div className="flex-1 text-center py-3">
          <span className="text-sm text-[var(--text-muted)] font-medium uppercase">{format(currentDate, 'EEE')}</span>
          <div className={`text-2xl font-light mt-1 ${isToday ? 'text-[var(--accent)] font-medium bg-[var(--accent)]/10 w-10 h-10 rounded-full flex items-center justify-center mx-auto' : ''}`}>
            {format(currentDate, 'd')}
          </div>
        </div>
      </div>
      
      <div className="flex flex-1 relative">
        <div className="w-16 border-r border-[var(--border)] shrink-0 relative bg-[var(--bg-card)]">
          {Array.from({ length: 24 }).map((_, i) => (
            <div 
              key={i} 
              className="absolute w-full pr-2 text-right text-xs font-medium text-[var(--text-primary)] border-b border-[var(--border)] opacity-90" 
              style={{ top: i * HOUR_HEIGHT, height: HOUR_HEIGHT }}
            >
              <span className="absolute -top-2.5 right-2 bg-[var(--bg-card)] px-1">
                {i === 0 ? '' : `${i.toString().padStart(2, '0')}:00`}
              </span>
            </div>
          ))}
        </div>
        <div className="flex-1 relative">
          <DayColumn 
            todos={dayTodos} 
            onTaskClick={(todo, e) => {
              const cloneDate = new Date(currentDate);
              onTaskClick(todo, e, cloneDate);
            }} 
            onToggleTodo={(todo) => onToggleTodo?.(todo, new Date(currentDate))}
            onEmptyClick={(hour) => {
              const clickedDate = new Date(currentDate);
              clickedDate.setHours(hour, 0, 0, 0);
              onEmptyClick?.(clickedDate);
            }}
            isToday={isToday} 
          />
        </div>
      </div>
    </div>
  );
}
