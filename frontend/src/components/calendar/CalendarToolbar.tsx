import { useEffect } from 'react';
import { format } from 'date-fns';
import { HiChevronLeft, HiChevronRight, HiPlus } from 'react-icons/hi';
import { useCalendar, type CalendarView } from './CalendarContext';
import FilterBar from '../FilterBar';
import SearchBar from '../SearchBar';
import type { TodoStatus } from '../../types/todo.types';

interface CalendarToolbarProps {
  onAddTodo: () => void;
  // Filter props passed down so toolbar owns the single unified bar
  searchValue: string;
  onSearchChange: (v: string) => void;
  filterStatus: TodoStatus;
  onFilterStatusChange: (v: TodoStatus) => void;
  counts: { all: number; active: number; completed: number; overdue: number };
}

const VIEW_LABELS: Record<CalendarView, string> = {
  day: 'Day',
  week: 'Week',
  month: 'Month',
  year: 'Year',
};

export default function CalendarToolbar({
  onAddTodo,
  searchValue,
  onSearchChange,
  filterStatus,
  onFilterStatusChange,
  counts,
}: CalendarToolbarProps) {
  const { view, setView, currentDate, today, next, prev } = useCalendar();

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768 && view !== 'day') setView('day');
    };
    window.addEventListener('resize', handleResize);
    handleResize();
    return () => window.removeEventListener('resize', handleResize);
  }, [view, setView]);

  const dateLabel =
    view === 'day'   ? format(currentDate, 'EEE, MMM d yyyy') :
    view === 'week'  ? format(currentDate, 'MMM yyyy') :
    view === 'month' ? format(currentDate, 'MMMM yyyy') :
                       format(currentDate, 'yyyy');

  return (
    <div className="bg-[var(--bg-card)] rounded-xl border border-[var(--border)] shadow-sm overflow-hidden">
      {/* ── Row 1: Nav + Date + View Switcher + Add Task ── */}
      <div className="flex items-center gap-2 px-4 py-3 border-b border-[var(--border)]/60">
        {/* Today */}
        <button
          onClick={today}
          className="hidden sm:block text-xs font-semibold px-3 py-1.5 rounded-lg border border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--border)] transition-all"
        >
          Today
        </button>

        {/* Prev / Next */}
        <div className="flex items-center bg-[var(--bg-secondary)] rounded-lg overflow-hidden border border-[var(--border)]">
          <button
            onClick={prev}
            aria-label="Previous"
            className="p-1.5 hover:bg-[var(--border)] transition-colors"
          >
            <HiChevronLeft className="w-4 h-4" />
          </button>
          <div className="w-px h-4 bg-[var(--border)]" />
          <button
            onClick={next}
            aria-label="Next"
            className="p-1.5 hover:bg-[var(--border)] transition-colors"
          >
            <HiChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Date label */}
        <h2 className="text-base sm:text-lg font-semibold tracking-tight text-[var(--text-primary)] min-w-0 flex-1">
          {dateLabel}
        </h2>

        {/* View switcher */}
        <div className="hidden md:flex items-center bg-[var(--bg-secondary)] p-0.5 rounded-lg border border-[var(--border)]">
          {(Object.keys(VIEW_LABELS) as CalendarView[]).map((v) => (
            <button
              key={v}
              onClick={() => setView(v)}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all duration-150 ${
                view === v
                  ? 'bg-[var(--bg-card)] text-[var(--accent)] shadow-sm'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              {VIEW_LABELS[v]}
            </button>
          ))}
        </div>

        {/* Add Task */}
        <button
          onClick={onAddTodo}
          className="btn btn-primary flex items-center gap-1.5 px-4 py-2 text-sm"
        >
          <HiPlus className="w-4 h-4" />
          <span className="hidden sm:inline">Add Task</span>
          <span className="sm:hidden">New</span>
        </button>
      </div>

      {/* ── Row 2: Search + Filters ── */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 px-4 py-2.5">
        <div className="w-full sm:w-56 flex-shrink-0">
          <SearchBar value={searchValue} onChange={onSearchChange} />
        </div>

        <div className="flex-1 overflow-x-auto">
          <FilterBar
            value={filterStatus}
            onChange={onFilterStatusChange}
            counts={counts}
          />
        </div>

        {/* Mobile: view switcher */}
        <div className="flex md:hidden items-center bg-[var(--bg-secondary)] p-0.5 rounded-lg border border-[var(--border)] flex-shrink-0">
          {(Object.keys(VIEW_LABELS) as CalendarView[]).map((v) => (
            <button
              key={v}
              onClick={() => setView(v)}
              className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-all duration-150 ${
                view === v
                  ? 'bg-[var(--bg-card)] text-[var(--accent)] shadow-sm'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              {VIEW_LABELS[v]}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
