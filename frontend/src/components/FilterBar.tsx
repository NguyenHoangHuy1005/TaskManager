import type { TodoStatus } from '../types/todo.types';
import { cn } from '../utils/cn';

const FILTERS: { label: string; value: TodoStatus }[] = [
  { label: 'All',       value: 'all'       },
  { label: 'Active',    value: 'active'    },
  { label: 'Completed', value: 'completed' },
  { label: 'Overdue',   value: 'overdue'   },
];

interface FilterBarProps {
  value: TodoStatus;
  onChange: (status: TodoStatus) => void;
  counts: { all: number; active: number; completed: number; overdue: number };
}

export default function FilterBar({ value, onChange, counts }: FilterBarProps) {
  return (
    <div
      className="flex items-center gap-1 p-1 rounded-xl"
      style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)' }}
      role="group"
      aria-label="Filter todos by status"
    >
      {FILTERS.map((filter) => (
        <button
          key={filter.value}
          id={`filter-${filter.value}`}
          onClick={() => onChange(filter.value)}
          className={cn(
            'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 whitespace-nowrap',
            value === filter.value
              ? 'text-white shadow-md'
              : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--border)]'
          )}
          style={
            value === filter.value
              ? {
                  background: 'linear-gradient(135deg, var(--accent), #8b5cf6)',
                  boxShadow: '0 2px 8px var(--accent-glow)',
                }
              : {}
          }
          aria-pressed={value === filter.value}
        >
          {filter.label}
          <span
            className={cn(
              'text-[10px] px-1.5 py-0.5 rounded-full font-bold',
              value === filter.value
                ? 'bg-white/25 text-white'
                : 'bg-[var(--border)] text-[var(--text-muted)]'
            )}
          >
            {counts[filter.value]}
          </span>
        </button>
      ))}
    </div>
  );
}
