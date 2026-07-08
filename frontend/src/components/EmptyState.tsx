import { RiTodoLine } from 'react-icons/ri';
import { HiOutlineSearch } from 'react-icons/hi';

interface EmptyStateProps {
  hasFilters?: boolean;
  onClearFilters?: () => void;
}

export default function EmptyState({ hasFilters = false, onClearFilters }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-20 px-4 animate-fade-in">
      {/* Icon */}
      <div
        className="w-20 h-20 rounded-2xl flex items-center justify-center mb-6"
        style={{ background: 'var(--accent-light)', border: '1px solid var(--border)' }}
      >
        {hasFilters ? (
          <HiOutlineSearch className="w-9 h-9 text-[var(--accent)]" />
        ) : (
          <RiTodoLine className="w-9 h-9 text-[var(--accent)]" />
        )}
      </div>

      {/* Text */}
      <h3 className="text-xl font-semibold text-[var(--text-primary)] mb-2">
        {hasFilters ? 'No results found' : 'No todos yet'}
      </h3>
      <p className="text-sm text-[var(--text-secondary)] text-center max-w-xs mb-6">
        {hasFilters
          ? 'Try adjusting your search or filter to find what you\'re looking for.'
          : 'Get started by adding your first todo. Stay organised and productive!'}
      </p>

      {/* Action */}
      {hasFilters && onClearFilters && (
        <button className="btn btn-ghost text-sm" onClick={onClearFilters}>
          Clear filters
        </button>
      )}
    </div>
  );
}
