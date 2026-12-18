import { forwardRef, useState } from 'react';
import { AlertCircle, Eye, EyeOff, ChevronDown } from 'lucide-react';
import { cn } from '../../utils/helpers';
import { useT } from '../../i18n';

export function Field({ label, error, hint, required, children, className }) {
  const t = useT();
  return (
    <div className={className}>
      {label && (
        <label className="label">
          {label}
          {required && <span className="ml-0.5 text-rose-500">*</span>}
        </label>
      )}
      {children}
      {error ? (
        <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-rose-600 dark:text-rose-400">
          <AlertCircle className="h-3.5 w-3.5" />
          {t(error)}
        </p>
      ) : (
        hint && <p className="mt-1.5 text-xs text-muted">{hint}</p>
      )}
    </div>
  );
}

export const Input = forwardRef(function Input(
  { label, error, hint, required, icon: Icon, className, containerClassName, type = 'text', ...props },
  ref
) {
  const [show, setShow] = useState(false);
  const t = useT();
  const isPassword = type === 'password';
  return (
    <Field label={label} error={error} hint={hint} required={required} className={containerClassName}>
      <div className="relative">
        {Icon && <Icon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />}
        <input
          ref={ref}
          type={isPassword && show ? 'text' : type}
          aria-invalid={!!error}
          className={cn('input', Icon && 'pl-10', isPassword && 'pr-11', error && 'input-error', className)}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            tabIndex={-1}
            onClick={() => setShow((s) => !s)}
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-slate-400 transition hover:text-slate-700 dark:hover:text-slate-200"
            aria-label={show ? t('Hide password') : t('Show password')}
          >
            {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        )}
      </div>
    </Field>
  );
});

export const Select = forwardRef(function Select(
  { label, error, hint, required, options = [], placeholder, className, containerClassName, icon: Icon, ...props },
  ref
) {
  return (
    <Field label={label} error={error} hint={hint} required={required} className={containerClassName}>
      <div className="relative">
        {Icon && <Icon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />}
        <select
          ref={ref}
          aria-invalid={!!error}
          className={cn('input cursor-pointer appearance-none pr-10', Icon && 'pl-10', error && 'input-error', className)}
          {...props}
        >
          {placeholder !== undefined && <option value="">{placeholder}</option>}
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
      </div>
    </Field>
  );
});

export const Textarea = forwardRef(function Textarea(
  { label, error, hint, required, className, containerClassName, rows = 3, ...props },
  ref
) {
  return (
    <Field label={label} error={error} hint={hint} required={required} className={containerClassName}>
      <textarea ref={ref} rows={rows} aria-invalid={!!error} className={cn('input resize-none', error && 'input-error', className)} {...props} />
    </Field>
  );
});
