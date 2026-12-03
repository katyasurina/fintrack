import { useEffect, useId } from 'react';
import { motion } from 'framer-motion';
import { X } from 'lucide-react';

/** Спільна оболонка модальних вікон. Використовуйте всередині <AnimatePresence>. */
export default function Modal({ title, onClose, children, width = 'sm:max-w-md' }) {
  const titleId = useId();

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [onClose]);

  return (
    <motion.div
      className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center bg-ember-950/45 backdrop-blur-sm sm:p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={`w-full ${width} max-h-[92dvh] overflow-y-auto rounded-t-[2rem] sm:rounded-[2rem] bg-card p-6 sm:p-7 shadow-pop`}
        initial={{ opacity: 0, y: 48, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 32, scale: 0.98 }}
        transition={{ type: 'spring', damping: 28, stiffness: 340 }}
      >
        <div className="flex items-center justify-between mb-6">
          <h2 id={titleId} className="text-xl font-extrabold tracking-tight">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрити"
            className="grid h-9 w-9 place-items-center rounded-full bg-canvas text-mute transition-colors hover:bg-soft hover:text-brandink"
          >
            <X size={18} />
          </button>
        </div>
        {children}
      </motion.div>
    </motion.div>
  );
}

export function Field({ label, children, className = '' }) {
  return (
    <label className={`block ${className}`}>
      <span className="field-label">{label}</span>
      {children}
    </label>
  );
}

export function FormError({ message }) {
  if (!message) return null;
  return (
    <p role="alert" className="rounded-2xl bg-soft-red px-4 py-3 text-sm font-medium text-red-600">{message}</p>
  );
}

export function ModalActions({ onClose, submitLabel, busy = false }) {
  return (
    <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
      <button type="button" onClick={onClose} className="btn-ghost">Скасувати</button>
      <button type="submit" disabled={busy} className="btn-primary">{busy ? 'Зачекайте…' : submitLabel}</button>
    </div>
  );
}
