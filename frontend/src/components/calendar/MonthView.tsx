import { format, isSameMonth, isSameDay, startOfMonth, endOfMonth, startOfWeek, endOfWeek, addDays } from 'date-fns';
import { useCalendar } from './CalendarContext';
import type { Todo } from '../../types/todo.types';
import { getTodosForDay } from './CalendarUtils';
import CalendarTask from './CalendarTask';

interface MonthViewProps {
  todos: Todo[];
  onTaskClick: (todo: Todo, e: React.MouseEvent, date: Date) => void;
  onToggleTodo?: (todo: Todo, date: Date) => void;
  onEmptyClick?: (date: Date) => void;
}

export default function MonthView({ todos, onTaskClick, onToggleTodo, onEmptyClick }: MonthViewProps) {
  const { currentDate, setView, setCurrentDate } = useCalendar();
  
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart, { weekStartsOn: 0 });
  const endDate = endOfWeek(monthEnd, { weekStartsOn: 0 });

  const dateFormat = "d";
  const rows = [];
  let days = [];
  let day = startDate;
  let formattedDate = "";

  while (day <= endDate) {
    for (let i = 0; i < 7; i++) {
      formattedDate = format(day, dateFormat);
      const cloneDay = day;
      const dayTodos = getTodosForDay(todos, cloneDay);
      
      days.push(
        <div
          key={day.toString()}
          className={`min-h-[120px] p-1 border-r border-b border-[var(--border)] flex flex-col gap-1 transition-colors cursor-pointer hover:bg-[var(--bg-secondary)] ${
            !isSameMonth(day, monthStart)
              ? "bg-[var(--bg-secondary)] text-[var(--text-muted)] opacity-50"
              : isSameDay(day, new Date())
              ? "bg-[var(--accent)]/5"
              : "bg-[var(--bg-card)]"
          }`}
          onClick={() => {
            onEmptyClick?.(cloneDay);
          }}
        >
          <div className="flex justify-end p-1">
            <span 
              className={`w-7 h-7 flex items-center justify-center rounded-full text-sm font-medium hover:bg-[var(--bg-card)] cursor-pointer ${
                isSameDay(day, new Date()) ? "bg-[var(--accent)] hover:bg-[var(--accent)] text-white shadow-sm" : ""
              }`}
              onClick={(e) => {
                e.stopPropagation();
                setCurrentDate(cloneDay);
                setView('day');
              }}
              title="View day"
            >
              {formattedDate}
            </span>
          </div>
          
          <div className="flex flex-col gap-1 overflow-hidden">
            {dayTodos.slice(0, 3).map((todo) => (
              <CalendarTask
                key={todo._id}
                todo={todo}
                isCompact={true}
                onClick={(t, e) => { e.stopPropagation(); onTaskClick(t, e, cloneDay); }}
                onToggle={(todo) => onToggleTodo?.(todo, cloneDay)}
                style={{ position: 'relative' }}
              />
            ))}
            {dayTodos.length > 3 && (
              <div 
                className="text-xs text-[var(--text-muted)] font-medium pl-1 hover:text-[var(--accent)] cursor-pointer"
                onClick={(e) => {
                  e.stopPropagation();
                  setCurrentDate(cloneDay);
                  setView('day');
                }}
              >
                + {dayTodos.length - 3} more
              </div>
            )}
          </div>
        </div>
      );
      day = addDays(day, 1);
    }
    rows.push(
      <div className="grid grid-cols-7" key={day.toString()}>
        {days}
      </div>
    );
    days = [];
  }

  return (
    <div className="flex flex-col bg-[var(--bg-card)] rounded-lg border border-[var(--border)] shadow-sm overflow-hidden min-w-0">
      <div className="grid grid-cols-7 border-b border-[var(--border)] bg-[var(--bg-secondary)] sticky top-0 z-30">
        {['CN', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'].map(dayName => (
          <div key={dayName} className="py-2 text-center text-xs font-medium uppercase text-[var(--text-muted)]">
            {dayName}
          </div>
        ))}
      </div>
      <div className="flex flex-col border-l border-t border-[var(--border)] relative z-10">
        {rows}
      </div>
    </div>
  );
}
