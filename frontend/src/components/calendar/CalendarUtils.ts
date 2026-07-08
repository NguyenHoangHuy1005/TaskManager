import type { Todo } from '../../types/todo.types';
import { isSameDay, isSameMonth, isSameYear } from 'date-fns';

/**
 * Extract start time and duration from a Todo.
 * Duration is encoded in description as "[duration:N.NN]" (hours) when
 * a start+end time pair is saved via the AddTodo / EditTodo modal.
 */
export const getTodoTimeProps = (todo: Todo) => {
  const dateStr = todo.deadline || todo.createdAt;
  const dateObj = new Date(dateStr);

  const startHour   = dateObj.getHours();
  const startMinute = dateObj.getMinutes();

  // Parse duration from description "[duration:N.NN]"
  let durationHours = 1;
  if (todo.description) {
    const match = todo.description.match(/\[duration:([\d.]+)\]/);
    if (match) {
      const parsed = parseFloat(match[1]);
      if (!isNaN(parsed) && parsed > 0) durationHours = parsed;
    }
  }

  return { dateObj, startHour, startMinute, durationHours };
};

/**
 * Checks if a todo falls on a specific target date, taking into account
 * its recurrence rule.
 */
export const isRecurringOnDay = (todo: Todo, targetDate: Date): boolean => {
  const { dateObj } = getTodoTimeProps(todo);
  const rec = todo.recurrence || 'none';

  // Normalize times to midnight for date-only comparisons
  const start = new Date(dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate());
  const target = new Date(targetDate.getFullYear(), targetDate.getMonth(), targetDate.getDate());

  // Check if target is an exception date
  if (todo.exceptionDates && todo.exceptionDates.length > 0) {
    const targetDateStr = `${target.getFullYear()}-${(target.getMonth() + 1).toString().padStart(2, '0')}-${target.getDate().toString().padStart(2, '0')}`;
    if (todo.exceptionDates.includes(targetDateStr)) return false;
  }

  // A recurring task never appears before its start date
  if (target < start) return false;

  // A recurring task never appears after its recurrence end date
  if (todo.recurrenceEndDate) {
    const end = new Date(todo.recurrenceEndDate);
    const normalizedEnd = new Date(end.getFullYear(), end.getMonth(), end.getDate());
    if (target > normalizedEnd) return false;
  }

  switch (rec) {
    case 'none':
      return start.getTime() === target.getTime();
    
    case 'daily':
      return true; // since we already checked target >= start
    
    case 'weekly':
      return start.getDay() === target.getDay();
    
    case 'monthly':
      return start.getDate() === target.getDate();
    
    case 'annually':
      return start.getDate() === target.getDate() && start.getMonth() === target.getMonth();
    
    case 'weekday':
      return target.getDay() >= 1 && target.getDay() <= 5;
    
    default:
      return start.getTime() === target.getTime();
  }
};

export const getTodosForDay = (todos: Todo[], targetDate: Date) =>
  todos.filter(t => isRecurringOnDay(t, targetDate));

export const getTodosForMonth = (todos: Todo[], targetDate: Date) =>
  todos.filter(t => {
    // For MonthView, we actually iterate over days and call getTodosForDay.
    // This function might be used elsewhere for general month filtering.
    // If we want to strictly find if a recurring task appears AT LEAST ONCE in a month:
    // It's easier to just check if the task started on or before the end of the month,
    // and if it's recurring, it's highly likely to appear in the month (except maybe 'annually' which needs month match).
    const { dateObj } = getTodoTimeProps(t);
    const start = new Date(dateObj.getFullYear(), dateObj.getMonth(), 1);
    const targetStart = new Date(targetDate.getFullYear(), targetDate.getMonth(), 1);
    
    const rec = t.recurrence || 'none';
    if (rec === 'none') {
      return isSameMonth(dateObj, targetDate) && isSameYear(dateObj, targetDate);
    }
    
    if (targetStart < start) return false;

    if (rec === 'annually') {
      return dateObj.getMonth() === targetDate.getMonth();
    }
    
    return true; // daily, weekly, monthly, weekday will all appear at least once in any subsequent month
  });
