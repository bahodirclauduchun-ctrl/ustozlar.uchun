import { ATTENDANCE_STATUSES } from '../../utils/constants';
import { cn } from '../../utils/helpers';
import { useT } from '../../i18n';

export default function StatusPicker({ value, onChange }) {
  const t = useT();
  return (
    <div className="grid grid-cols-4 gap-1.5 sm:flex" role="radiogroup">
      {Object.entries(ATTENDANCE_STATUSES).map(([key, s]) => {
        const Icon = s.icon;
        const active = value === key;
        return (
          <button
            key={key}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(key)}
            className={cn(
              'inline-flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold ring-1 ring-inset transition-all sm:px-3',
              active ? s.active : 'bg-white text-slate-500 ring-slate-200 hover:bg-slate-50 hover:text-slate-800 dark:bg-slate-900 dark:text-slate-400 dark:ring-slate-700 dark:hover:bg-slate-800'
            )}
          >
            <Icon className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{t(s.label)}</span>
            <span className="sm:hidden">{t(s.label).slice(0, 4)}</span>
          </button>
        );
      })}
    </div>
  );
}
