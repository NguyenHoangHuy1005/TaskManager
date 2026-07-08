import type { ReactNode } from 'react';
import { RiTodoFill } from 'react-icons/ri';

interface MainLayoutProps {
  children: ReactNode;
}

export default function MainLayout({ children }: MainLayoutProps) {
  return (
    <div className="min-h-screen flex flex-col" style={{ background: 'var(--bg-primary)' }}>

      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <header
        className="sticky top-0 z-40 border-b"
        style={{
          background:
            'linear-gradient(180deg, rgba(10,15,30,0.98) 0%, rgba(10,15,30,0.9) 100%)',
          borderColor: 'var(--border)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
        }}
      >
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 h-16 flex items-center gap-3">
          {/* Logo */}
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{
              background: 'linear-gradient(135deg, var(--accent), #8b5cf6)',
              boxShadow: '0 4px 14px var(--accent-glow)',
            }}
          >
            <RiTodoFill className="w-5 h-5 text-white" />
          </div>

          {/* Title */}
          <div className="flex-1">
            <h1
              className="text-lg font-bold leading-none"
              style={{
                background: 'linear-gradient(135deg, #f0f4ff, #a5b4fc)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}
            >
              TodoFlow
            </h1>
            <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
              Stay focused, stay productive
            </p>
          </div>
        </div>
      </header>

      {/* ── Main Content ────────────────────────────────────────────────────── */}
      <main className="flex-1 max-w-[1600px] mx-auto w-full px-4 sm:px-6 py-4 flex flex-col min-h-0">
        {children}
      </main>

      {/* ── Footer ─────────────────────────────────────────────────────────── */}
      <footer
        className="py-4 text-center text-xs border-t"
        style={{ color: 'var(--text-muted)', borderColor: 'var(--border)' }}
      >
        TodoFlow — Built with React &amp; Express
      </footer>
    </div>
  );
}
