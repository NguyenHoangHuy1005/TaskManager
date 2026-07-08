import { motion } from 'framer-motion';
import { HiCheck } from 'react-icons/hi';
import type { Todo } from '../../types/todo.types';
import type { LayoutEventResult } from './calendar-layout';
import { formatTimeRange, formatShortTime } from './calendar-layout';
import { getTodoTimeProps } from './CalendarUtils';

// ─── Color helpers ────────────────────────────────────────────────────────────

function getTaskColors(todo: Todo): { bg: string; border: string; text: string; dimText: string } {
  if (todo.completed) {
    return {
      bg: 'rgba(95,99,104,0.55)',
      border: 'rgba(95,99,104,0.3)',
      text: 'rgba(255,255,255,0.85)',
      dimText: 'rgba(255,255,255,0.7)',
    };
  }
  const bg = todo.color || '#0ea5e9';
  return { bg, border: bg, text: '#ffffff', dimText: 'rgba(255,255,255,0.95)' };
}

// ─── Grid-mode CalendarTask (Day / Week view) ─────────────────────────────────

interface CalendarTaskGridProps {
  todo: Todo;
  layout: LayoutEventResult;
  hourHeight: number;
  onClick: (todo: Todo, e: React.MouseEvent) => void;
  onToggle?: (todo: Todo) => void;
  isCompact?: false;
  style?: never;
  className?: never;
}

// ─── Compact-mode CalendarTask (Month view) ───────────────────────────────────

interface CalendarTaskCompactProps {
  todo: Todo;
  isCompact: true;
  onClick: (todo: Todo, e: React.MouseEvent) => void;
  onToggle?: (todo: Todo) => void;
  layout?: never;
  hourHeight?: never;
  style?: React.CSSProperties;
  className?: string;
}

type CalendarTaskProps = CalendarTaskGridProps | CalendarTaskCompactProps;

// ─── Compact chip (month view) ────────────────────────────────────────────────

function CompactChip({ todo, onClick, style, className = '' }: CalendarTaskCompactProps) {
  const colors = getTaskColors(todo);
  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      style={{ ...style, background: colors.bg, borderColor: colors.border, color: colors.text }}
      onClick={(e) => { e.stopPropagation(); onClick(todo, e); }}
      className={`flex items-center gap-1 px-1.5 py-0.5 rounded text-xs font-medium border cursor-pointer select-none overflow-hidden ${className}`}
    >
      {todo.completed && (
        <div
          className="w-3 h-3 rounded-full border flex items-center justify-center transition-colors flex-shrink-0"
          style={{ borderColor: colors.dimText, background: colors.dimText }}
        >
          <HiCheck className="w-2 h-2" style={{ color: colors.bg }} />
        </div>
      )}
      <span className={`truncate ${todo.completed ? 'line-through opacity-80' : ''}`}>{todo.title}</span>
    </motion.div>
  );
}

// ─── Block (day / week view) ──────────────────────────────────────────────────

function EventBlock({
  todo,
  layout,
  eventStart,
  eventEnd,
  hourHeight,
  onClick,
  onToggle,
}: {
  todo: Todo;
  layout: LayoutEventResult;
  eventStart: number;
  eventEnd: number;
  hourHeight: number;
  onClick: (todo: Todo, e: React.MouseEvent) => void;
  onToggle?: (id: string) => void;
}) {
  const PX_PER_MIN = hourHeight / 60;
  const top = layout.top * PX_PER_MIN;
  const height = layout.height * PX_PER_MIN;
  
  // Notice the - 4px width adjustment to prevent them touching the edge
  // and left padding for columns.
  const left = `calc(${layout.left}%)`;
  const width = `calc(${layout.width}% - 4px)`;

  const colors = getTaskColors(todo);

  const showTime = height >= 44;
  const showTimeInline = height >= 28 && height < 44;

  const timeLabel = formatTimeRange(eventStart, eventEnd);
  const shortLabel = formatShortTime(eventStart);

  return (
    <motion.div
      whileHover={{ filter: 'brightness(1.12)', zIndex: 100 }}
      style={{
        position: 'absolute',
        top,
        height,
        left,
        width,
        zIndex: layout.zIndex,
        background: colors.bg,
        // The white border perfectly separates overlapping events like Google Calendar!
        border: `1px solid var(--bg-card)`, 
        borderRadius: '5px',
        color: colors.text,
        cursor: 'pointer',
        overflow: 'hidden',
        userSelect: 'none',
        boxSizing: 'border-box',
      }}
      onClick={(e) => { e.stopPropagation(); onClick(todo, e); }}
    >
      <div className="flex flex-col h-full px-1.5 pt-0.5 pb-1 leading-tight relative">
        <div className="flex items-start gap-1 min-w-0">
          <button
            className="flex-shrink-0 mt-0.5 relative z-10"
            onClick={(e) => { e.stopPropagation(); onToggle?.(todo); }}
            title={todo.completed ? 'Mark incomplete' : 'Mark complete'}
          >
            <div
              className={`w-3 h-3 rounded-full border flex items-center justify-center transition-colors`}
              style={{ borderColor: colors.dimText, background: todo.completed ? colors.dimText : 'transparent' }}
            >
              {todo.completed && <HiCheck className="w-2 h-2" style={{ color: colors.bg }} />}
            </div>
          </button>

          <span
            className="font-semibold text-xs leading-tight truncate flex-1 min-w-0"
            style={{ textDecoration: todo.completed ? 'line-through' : 'none', color: colors.text }}
          >
            {todo.title}
          </span>
        </div>

        {showTime && (
            <div className="text-[10px] mt-0.5 font-medium" style={{ color: colors.dimText }}>
              {timeLabel}
            </div>
        )}
        {showTimeInline && (
          <span className="text-[10px] leading-tight ml-4 truncate font-medium" style={{ color: colors.dimText }}>
            {shortLabel}
          </span>
        )}
      </div>
    </motion.div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function CalendarTask(props: CalendarTaskProps) {
  if (props.isCompact) {
    return <CompactChip {...props} />;
  }

  const { todo, layout, hourHeight, onClick, onToggle } = props;
  const { startHour, startMinute, durationHours } = getTodoTimeProps(todo);
  const eventStart = startHour * 60 + startMinute;
  const eventEnd   = eventStart + Math.round(durationHours * 60);

  return (
    <EventBlock
      todo={todo}
      layout={layout}
      eventStart={eventStart}
      eventEnd={eventEnd}
      hourHeight={hourHeight}
      onClick={onClick}
      onToggle={onToggle}
    />
  );
}
