import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { CheckCircle2, XCircle, Info, AlertTriangle, X } from 'lucide-react';
import { uid } from '../utils/helpers';

const ToastContext = createContext(null);

const STYLES = {
  success: { icon: CheckCircle2, accent: 'text-emerald-500', bar: 'bg-emerald-500' },
  error: { icon: XCircle, accent: 'text-rose-500', bar: 'bg-rose-500' },
  info: { icon: Info, accent: 'text-brand-500', bar: 'bg-brand-500' },
  warning: { icon: AlertTriangle, accent: 'text-amber-500', bar: 'bg-amber-500' },
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const dismiss = useCallback((id) => setToasts((t) => t.filter((x) => x.id !== id)), []);

  const push = useCallback(
    (type, title, description) => {
      const id = uid('toast');
      setToasts((t) => [...t.slice(-3), { id, type, title, description }]);
      setTimeout(() => dismiss(id), 3800);
    },
    [dismiss]
  );

  const toast = useMemo(
    () => ({
      success: (title, description) => push('success', title, description),
      error: (title, description) => push('error', title, description),
      info: (title, description) => push('info', title, description),
      warning: (title, description) => push('warning', title, description),
    }),
    [push]
  );

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div className="pointer-events-none fixed inset-x-4 bottom-4 z-[100] flex flex-col items-end gap-2.5 sm:inset-x-auto sm:right-6 sm:bottom-6">
        {toasts.map((t) => {
          const { icon: Icon, accent, bar } = STYLES[t.type];
          return (
            <div
              key={t.id}
              role="status"
              className="pointer-events-auto relative flex w-full max-w-sm animate-slide-in items-start gap-3 overflow-hidden rounded-xl border border-slate-200/80 bg-white/95 p-4 pr-10 shadow-lift backdrop-blur dark:border-slate-700 dark:bg-slate-900/95 sm:w-96"
            >
              <span className={`absolute inset-y-0 left-0 w-1 ${bar}`} />
              <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${accent}`} />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-strong">{t.title}</p>
                {t.description && <p className="mt-0.5 text-sm text-muted">{t.description}</p>}
              </div>
              <button
                onClick={() => dismiss(t.id)}
                className="absolute right-2.5 top-2.5 rounded-md p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
                aria-label="×"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
