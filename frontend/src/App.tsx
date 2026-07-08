import { Toaster } from 'react-hot-toast';
import MainLayout from './layouts/MainLayout';
import HomePage from './pages/HomePage';
import './App.css';

function App() {
  return (
    <>
      <MainLayout>
        <HomePage />
      </MainLayout>

      {/* ── Toast Notifications ────────────────────────────────────────────── */}
      <Toaster
        position="bottom-right"
        gutter={12}
        toastOptions={{
          duration: 3000,
          style: {
            background: 'var(--bg-card)',
            color: 'var(--text-primary)',
            border: '1px solid var(--border)',
            borderRadius: '0.75rem',
            fontSize: '0.875rem',
            padding: '0.75rem 1rem',
            boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
          },
          success: {
            iconTheme: { primary: 'var(--success)', secondary: 'transparent' },
          },
          error: {
            iconTheme: { primary: 'var(--danger)', secondary: 'transparent' },
          },
        }}
      />
    </>
  );
}

export default App;
