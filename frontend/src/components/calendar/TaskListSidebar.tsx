import React, { useMemo } from 'react';
import type { Todo } from '../../types/todo.types';
import { format } from 'date-fns';
import { vi } from 'date-fns/locale';
import { BiPlus, BiCircle, BiCheckCircle, BiRepeat, BiLinkExternal } from 'react-icons/bi';

interface TaskListSidebarProps {
  todos: Todo[];
  onAddTodo: () => void;
  onToggleTodo: (todo: Todo, date: Date) => void;
  onTaskClick: (todo: Todo, date: Date | null, e: React.MouseEvent) => void;
}

export default function TaskListSidebar({
  todos,
  onAddTodo,
  onToggleTodo,
  onTaskClick,
}: TaskListSidebarProps) {
  // Sort todos: Active first, then completed. Sorted by deadline.
  const sortedTodos = useMemo(() => {
    return [...todos].sort((a, b) => {
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      
      const dateA = a.deadline ? new Date(a.deadline).getTime() : 0;
      const dateB = b.deadline ? new Date(b.deadline).getTime() : 0;
      
      if (dateA === dateB) {
        return a.title.localeCompare(b.title);
      }
      return dateA - dateB;
    });
  }, [todos]);

  const formatTaskDate = (todo: Todo) => {
    if (!todo.deadline) return null;
    const date = new Date(todo.deadline);
    
    // Capitalize first letter of weekday
    let dateStr = format(date, "EEEE, d 'thg' M", { locale: vi });
    dateStr = dateStr.charAt(0).toUpperCase() + dateStr.slice(1);
    
    // Check if it's an all-day task (midnight)
    const isAllDay = date.getHours() === 0 && date.getMinutes() === 0;
    
    if (!isAllDay) {
      dateStr += format(date, ", HH:mm");
    }
    return dateStr;
  };

  return (
    <div className="w-80 flex-shrink-0 bg-[var(--bg-card)] border border-[var(--border)] rounded-lg shadow-sm flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-[var(--border)]">
        <div>
          <h2 className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-1">TASKS</h2>
          <h1 className="text-lg font-medium text-[var(--text-primary)] flex items-center gap-2">
            Việc cần làm của tôi
          </h1>
        </div>
        <div className="flex items-center gap-1">
          <button
            className="p-2 text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] rounded-full transition-colors"
            title="Open in new window"
          >
            <BiLinkExternal size={20} />
          </button>
        </div>
      </div>

      {/* Task List */}
      <div className="flex-1 overflow-y-auto p-2 space-y-1 custom-scrollbar">
        {sortedTodos.map((todo) => {
          const dateStr = formatTaskDate(todo);
          return (
            <div
              key={todo._id}
              className="group flex items-start gap-3 p-3 rounded-lg hover:bg-[var(--bg-hover)] transition-colors cursor-pointer"
              onClick={(e) => onTaskClick(todo, todo.deadline ? new Date(todo.deadline) : null, e)}
            >
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleTodo(todo, todo.deadline ? new Date(todo.deadline) : new Date());
                }}
                className={`mt-0.5 flex-shrink-0 transition-colors ${
                  todo.completed ? 'text-[var(--primary)]' : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
                title={todo.completed ? 'Mark incomplete' : 'Mark complete'}
              >
                {todo.completed ? <BiCheckCircle size={22} /> : <BiCircle size={22} />}
              </button>
              
              <div className="flex-1 min-w-0">
                <p
                  className={`text-sm truncate ${
                    todo.completed ? 'text-[var(--text-muted)] line-through' : 'text-[var(--text-primary)]'
                  }`}
                >
                  {todo.title}
                </p>
                
                {dateStr && (
                  <div className={`inline-flex items-center gap-1.5 mt-1 px-2 py-0.5 rounded-full border text-xs ${
                    todo.completed 
                      ? 'border-[var(--border)] text-[var(--text-muted)]' 
                      : 'border-[var(--border)] text-[var(--text-secondary)]'
                  }`}>
                    <span>{dateStr}</span>
                    {todo.recurrence && todo.recurrence !== 'none' && (
                      <BiRepeat size={12} className="ml-1" />
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}
        {sortedTodos.length === 0 && (
          <div className="p-4 text-center text-sm text-[var(--text-muted)]">
            Chưa có công việc nào.
          </div>
        )}
      </div>
    </div>
  );
}
