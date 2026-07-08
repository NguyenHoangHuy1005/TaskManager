import { format, isSameDay, startOfWeek, addDays } from 'date-fns';
import { useCalendar } from './CalendarContext';
import DayColumn, { HOUR_HEIGHT } from './DayColumn';
import type { Todo } from '../../types/todo.types';
import { getTodosForDay } from './CalendarUtils';

interface WeekViewProps {
  todos: Todo[];
  onTaskClick: (todo: Todo, e: React.MouseEvent, date: Date) => void;
  onToggleTodo?: (todo: Todo, date: Date) => void;
  onEmptyClick?: (date: Date) => void;
}

export default function WeekView({ todos, onTaskClick, onToggleTodo, onEmptyClick }: WeekViewProps) {
  const { currentDate } = useCalendar();
  // Google Calendar style: week starts on Sunday (0)
  const weekStart = startOfWeek(currentDate, { weekStartsOn: 0 }); 
  const days = Array.from({ length: 7 }).map((_, i) => addDays(weekStart, i));

  return (
    <div className="flex flex-col h-[70vh] min-h-[600px] overflow-x-auto overflow-y-auto bg-[var(--bg-card)] rounded-lg border border-[var(--border)] shadow-sm">
      <div className="flex border-b border-[var(--border)] bg-[var(--bg-secondary)] sticky top-0 z-30 w-full">
        <div className="w-12 sm:w-16 border-r border-[var(--border)] shrink-0" />
        {days.map((day) => {
          const isToday = isSameDay(day, new Date());
          return (
            <div key={day.toString()} className="flex-1 min-w-0 text-center py-2 border-r border-[var(--border)] last:border-r-0">
              <span className={`text-xs font-medium uppercase ${isToday ? 'text-[var(--accent)]' : 'text-[var(--text-muted)]'}`}>
                {{'Sun': 'CN', 'Mon': 'Thứ 2', 'Tue': 'Thứ 3', 'Wed': 'Thứ 4', 'Thu': 'Thứ 5', 'Fri': 'Thứ 6', 'Sat': 'Thứ 7'}[format(day, 'EEE')]}
              </span>
              <div className={`text-xl mx-auto mt-1 flex items-center justify-center w-8 h-8 rounded-full ${isToday ? 'bg-[var(--accent)] text-white font-medium shadow-md' : 'font-light'}`}>
                {format(day, 'd')}
              </div>
            </div>
          );
        })}
      </div>
      
      <div className="flex flex-1 relative min-w-0 z-10">
        <div className="w-12 sm:w-16 border-r border-[var(--border)] shrink-0 relative bg-[var(--bg-card)]">
          {Array.from({ length: 24 }).map((_, i) => (
            <div 
              key={i} 
              className="absolute w-full pr-2 text-right text-[11px] font-medium text-[var(--text-primary)] opacity-90" 
              style={{ top: i * HOUR_HEIGHT, height: HOUR_HEIGHT }}
            >
              <span className="absolute -top-2.5 right-2 bg-[var(--bg-card)] px-1 z-10">
                {i === 0 ? '' : `${i.toString().padStart(2, '0')}:00`}
              </span>
            </div>
          ))}
        </div>
        <div className="flex flex-1 relative">
          {days.map((day) => (
            <DayColumn
              key={day.toString()}
              todos={getTodosForDay(todos, day)}
              onTaskClick={(todo, e) => { e.stopPropagation(); onTaskClick(todo, e, day); }}
              onToggleTodo={(todo) => onToggleTodo?.(todo, day)}
              onEmptyClick={(hour) => {
                const clickedDate = new Date(day);
                clickedDate.setHours(hour, 0, 0, 0);
                onEmptyClick?.(clickedDate);
              }}
              isToday={isSameDay(day, new Date())}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
