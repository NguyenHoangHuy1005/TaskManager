import { createContext, useContext, useState, type ReactNode } from 'react';

export type CalendarView = 'day' | 'week' | 'month' | 'year';

interface CalendarContextProps {
  view: CalendarView;
  setView: (view: CalendarView) => void;
  currentDate: Date;
  setCurrentDate: (date: Date) => void;
  today: () => void;
  next: () => void;
  prev: () => void;
}

const CalendarContext = createContext<CalendarContextProps | undefined>(undefined);

export const CalendarProvider = ({ children }: { children: ReactNode }) => {
  const [view, setView] = useState<CalendarView>('week');
  const [currentDate, setCurrentDate] = useState(new Date());

  const today = () => setCurrentDate(new Date());

  const next = () => {
    setCurrentDate((prevDate) => {
      const newDate = new Date(prevDate);
      if (view === 'day') newDate.setDate(newDate.getDate() + 1);
      if (view === 'week') newDate.setDate(newDate.getDate() + 7);
      if (view === 'month') newDate.setMonth(newDate.getMonth() + 1);
      if (view === 'year') newDate.setFullYear(newDate.getFullYear() + 1);
      return newDate;
    });
  };

  const prev = () => {
    setCurrentDate((prevDate) => {
      const newDate = new Date(prevDate);
      if (view === 'day') newDate.setDate(newDate.getDate() - 1);
      if (view === 'week') newDate.setDate(newDate.getDate() - 7);
      if (view === 'month') newDate.setMonth(newDate.getMonth() - 1);
      if (view === 'year') newDate.setFullYear(newDate.getFullYear() - 1);
      return newDate;
    });
  };

  return (
    <CalendarContext.Provider value={{ view, setView, currentDate, setCurrentDate, today, next, prev }}>
      {children}
    </CalendarContext.Provider>
  );
};

export const useCalendar = () => {
  const context = useContext(CalendarContext);
  if (!context) throw new Error('useCalendar must be used within a CalendarProvider');
  return context;
};
