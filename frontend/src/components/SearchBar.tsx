import { HiOutlineSearch, HiX } from 'react-icons/hi';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
}

export default function SearchBar({ value, onChange }: SearchBarProps) {
  return (
    <div className="relative flex-1">
      {/* Search Icon */}
      <HiOutlineSearch
        className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 pointer-events-none"
        style={{ color: 'var(--text-muted)' }}
      />

      <input
        id="search-todos"
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search todos..."
        className="input pl-10 pr-10"
        aria-label="Search todos"
      />

      {/* Clear Button */}
      {value && (
        <button
          onClick={() => onChange('')}
          className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 rounded-md transition-colors"
          style={{ color: 'var(--text-muted)' }}
          aria-label="Clear search"
        >
          <HiX className="w-4 h-4 hover:text-[var(--text-primary)]" />
        </button>
      )}
    </div>
  );
}
