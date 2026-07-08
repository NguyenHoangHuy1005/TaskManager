import { useMemo } from 'react';
import type { Todo } from '../../types/todo.types';
import CalendarTask from './CalendarTask';
import { getTodoTimeProps } from './CalendarUtils';
import { computeCalendarLayout } from './calendar-layout';

interface DayColumnProps {
  todos: Todo[];
  onTaskClick: (todo: Todo, e: React.MouseEvent) => void;
  onToggleTodo?: (todo: Todo) => void;
  onEmptyClick?: (hour: number) => void;
  isToday: boolean;
}

export const HOUR_HEIGHT = 60; // 60px per hour → 1px per minute (clean math)
const TOTAL_HEIGHT = 24 * HOUR_HEIGHT; // 1440px

export default function DayColumn({
  todos, onTaskClick, onToggleTodo, onEmptyClick, isToday,
}: DayColumnProps) {

  // ── Build layout once per todos change ──────────────────────────────────────
  const { layoutMap } = useMemo(() => {
    const inputs = todos.map(todo => {
      const { startHour, startMinute, durationHours } = getTodoTimeProps(todo);
      const start = startHour * 60 + startMinute;
      const end   = Math.min(start + Math.round(durationHours * 60), 24 * 60);
      return { id: todo._id, start: Math.max(0, start), end };
    }).filter(e => e.start < e.end);

    const results = computeCalendarLayout(inputs);
    const map = new Map(results.map(r => [r.id, r]));
    return { layoutMap: map };
  }, [todos]);

  return (
    <div
      className={`relative flex-1 border-r border-[var(--border)] min-w-0 ${isToday ? 'bg-[var(--accent)]/5' : ''}`}
    >
      <div style={{ position: 'relative', height: TOTAL_HEIGHT }}>

        {/* ── Layer 1: Hour grid lines (visual only) ─────────────────────── */}
        {Array.from({ length: 24 }).map((_, i) => (
          <div key={`hl-${i}`}>
            {/* Full-hour line */}
            <div
              className="absolute left-0 right-0 border-t border-[var(--border)] pointer-events-none"
              style={{ top: i * HOUR_HEIGHT, opacity: 0.55 }}
            />
            {/* Half-hour dashed line */}
            <div
              className="absolute left-0 right-0 pointer-events-none"
              style={{
                top: i * HOUR_HEIGHT + HOUR_HEIGHT / 2,
                borderTop: '1px dashed var(--border)',
                opacity: 0.3,
              }}
            />
          </div>
        ))}

        {/* ── Layer 2: Click zones (one per hour, z-index 1) ─────────────── */}
        {Array.from({ length: 24 }).map((_, i) => (
          <div
            key={`cz-${i}`}
            className="absolute left-0 right-0 cursor-pointer hover:bg-[var(--accent)]/10 transition-colors"
            style={{ top: i * HOUR_HEIGHT, height: HOUR_HEIGHT, zIndex: 1 }}
            onClick={() => onEmptyClick?.(i)}
          />
        ))}

        {/* ── Layer 3: Current-time indicator (z-index 5) ────────────────── */}
        {isToday && (() => {
          const now = new Date();
          const topPx = (now.getHours() * 60 + now.getMinutes()); // 1px per min
          return (
            <div
              className="absolute left-0 right-0 pointer-events-none"
              style={{ top: topPx, zIndex: 5 }}
            >
              <div
                className="absolute left-0 right-0"
                style={{ borderTop: '2px solid var(--danger)', opacity: 0.85 }}
              />
              <div
                className="absolute rounded-full"
                style={{
                  left: -5, top: -5,
                  width: 10, height: 10,
                  background: 'var(--danger)',
                  opacity: 0.85,
                }}
              />
            </div>
          );
        })()}

        {/* ── Layer 4: Tasks (z-index 2, above click zones) ─────────────── */}
        {todos.map(todo => {
          const layout = layoutMap.get(todo._id);
          if (!layout) return null;
          return (
            <CalendarTask
              key={todo._id}
              todo={todo}
              layout={layout}
              hourHeight={HOUR_HEIGHT}
              onClick={onTaskClick}
              onToggle={onToggleTodo}
            />
          );
        })}

      </div>
    </div>
  );
}
