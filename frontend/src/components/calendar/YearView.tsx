import { format, startOfYear, addMonths, startOfMonth, endOfMonth, startOfWeek, endOfWeek, addDays, isSameMonth, isSameDay } from 'date-fns';
import { useCalendar } from './CalendarContext';

export default function YearView() {
  const { currentDate, setView, setCurrentDate } = useCalendar();
  const yearStart = startOfYear(currentDate);
  const months = Array.from({ length: 12 }).map((_, i) => addMonths(yearStart, i));

  const renderMonth = (monthDate: Date) => {
    const monthStart = startOfMonth(monthDate);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfWeek(monthStart, { weekStartsOn: 1 });
    const endDate = endOfWeek(monthEnd, { weekStartsOn: 1 });

    const rows = [];
    let days = [];
    let day = startDate;

    while (day <= endDate) {
      for (let i = 0; i < 7; i++) {
        const cloneDay = day;
        days.push(
          <div
            key={day.toString()}
            className={`flex items-center justify-center text-[10px] w-6 h-6 rounded-full ${
              !isSameMonth(day, monthStart)
                ? 'text-[var(--text-muted)] opacity-30'
                : isSameDay(day, new Date())
                ? 'bg-[var(--accent)] text-white font-bold'
                : 'text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] cursor-pointer'
            }`}
            onClick={(e) => {
              if (isSameMonth(cloneDay, monthStart)) {
                e.stopPropagation();
                setCurrentDate(cloneDay);
                setView('day');
              }
            }}
          >
            {format(day, 'd')}
          </div>
        );
        day = addDays(day, 1);
      }
      rows.push(<div className="flex justify-between w-full" key={day.toString()}>{days}</div>);
      days = [];
    }

    return (
      <div 
        key={monthDate.toString()}
        className="flex flex-col p-4 border border-[var(--border)] rounded-lg bg-[var(--bg-card)] hover:shadow-md transition-shadow cursor-pointer"
        onClick={() => {
          setCurrentDate(monthDate);
          setView('month');
        }}
      >
        <h3 className="font-semibold text-lg mb-3 text-[var(--accent)]">{format(monthDate, 'MMMM')}</h3>
        <div className="flex justify-between w-full mb-1 text-[10px] font-medium text-[var(--text-muted)] uppercase">
          {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => (
            <div key={i} className="w-6 text-center">{d}</div>
          ))}
        </div>
        <div className="flex flex-col gap-1">
          {rows}
        </div>
      </div>
    );
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 p-4 bg-[var(--bg-secondary)]/30 rounded-lg border border-[var(--border)] overflow-y-auto">
      {months.map(renderMonth)}
    </div>
  );
}
