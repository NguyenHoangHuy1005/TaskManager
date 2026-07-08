/**
 * Merges class names, filtering out falsy values.
 * Lightweight alternative to clsx for conditional Tailwind classes.
 *
 * Usage:
 *   cn('base-class', isActive && 'active-class', 'always-on')
 */
export const cn = (...classes: (string | boolean | undefined | null)[]): string => {
  return classes.filter(Boolean).join(' ');
};
