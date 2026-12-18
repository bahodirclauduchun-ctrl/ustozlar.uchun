import { Search, X } from 'lucide-react';
import { cn } from '../../utils/helpers';
import { useT } from '../../i18n';

export default function SearchInput({ value, onChange, placeholder, className }) {
  const t = useT();
  return (
    <div className={cn('relative', className)}>
      <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder ?? t('Search…')} className="input pl-10 pr-9" />
      {value && (
        <button
          onClick={() => onChange('')}
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
          aria-label={t('Clear search')}
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
