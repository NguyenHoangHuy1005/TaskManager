import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { HiX } from 'react-icons/hi';
import type { Todo } from '../types/todo.types';

export type RecurrenceMode = 'single' | 'forward' | 'all';

interface RecurrencePromptDialogProps {
  todo: Todo | null;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (mode: RecurrenceMode) => void;
  action: 'edit' | 'delete';
}

export default function RecurrencePromptDialog({
  todo,
  isOpen,
  onClose,
  onConfirm,
  action
}: RecurrencePromptDialogProps) {
  const [selectedMode, setSelectedMode] = useState<RecurrenceMode>('single');

  // Reset selection each time the dialog is freshly opened
  useEffect(() => {
    if (isOpen) setSelectedMode('single');
  }, [isOpen]);

  if (!isOpen || !todo) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        />
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          className="relative w-full max-w-sm bg-[var(--bg-card)] rounded-xl shadow-2xl border border-[var(--border)] overflow-hidden"
        >
          <div className="flex items-center justify-between p-4 border-b border-[var(--border)]">
            <h2 className="text-lg font-bold">
              {action === 'delete' ? 'Xóa công việc lặp lại' : 'Sửa công việc lặp lại'}
            </h2>
            <button
              onClick={onClose}
              className="p-1 rounded-md text-[var(--text-muted)] hover:bg-[var(--border)] transition-colors"
            >
              <HiX className="w-5 h-5" />
            </button>
          </div>
          
          <div className="p-4 space-y-4">
            <p className="text-sm text-[var(--text-muted)]">
              Bạn đang thay đổi một công việc lặp lại. Thay đổi này sẽ áp dụng cho:
            </p>
            
            <div className="flex flex-col gap-3">
              <label className="flex items-center gap-3 cursor-pointer p-2 rounded hover:bg-[var(--bg-secondary)] transition-colors">
                <input
                  type="radio"
                  name="recurrenceMode"
                  value="single"
                  checked={selectedMode === 'single'}
                  onChange={(e) => setSelectedMode(e.target.value as RecurrenceMode)}
                  className="w-4 h-4 text-[var(--accent)] bg-transparent border-[var(--border)] focus:ring-[var(--accent)]"
                />
                <span className="text-sm font-medium">Sự kiện này</span>
              </label>
              
              <label className="flex items-center gap-3 cursor-pointer p-2 rounded hover:bg-[var(--bg-secondary)] transition-colors">
                <input
                  type="radio"
                  name="recurrenceMode"
                  value="forward"
                  checked={selectedMode === 'forward'}
                  onChange={(e) => setSelectedMode(e.target.value as RecurrenceMode)}
                  className="w-4 h-4 text-[var(--accent)] bg-transparent border-[var(--border)] focus:ring-[var(--accent)]"
                />
                <span className="text-sm font-medium">Sự kiện này và các sự kiện về sau</span>
              </label>
              
              <label className="flex items-center gap-3 cursor-pointer p-2 rounded hover:bg-[var(--bg-secondary)] transition-colors">
                <input
                  type="radio"
                  name="recurrenceMode"
                  value="all"
                  checked={selectedMode === 'all'}
                  onChange={(e) => setSelectedMode(e.target.value as RecurrenceMode)}
                  className="w-4 h-4 text-[var(--accent)] bg-transparent border-[var(--border)] focus:ring-[var(--accent)]"
                />
                <span className="text-sm font-medium">Tất cả các sự kiện</span>
              </label>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 p-4 border-t border-[var(--border)] bg-[var(--bg-secondary)]">
            <button
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium hover:bg-[var(--border)] rounded-md transition-colors"
            >
              Hủy
            </button>
            <button
              onClick={() => {
                onConfirm(selectedMode);
                onClose();
              }}
              className="px-4 py-2 text-sm font-medium bg-[var(--accent)] text-white hover:bg-[var(--accent)]/90 rounded-md transition-colors"
            >
              Xác nhận
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
