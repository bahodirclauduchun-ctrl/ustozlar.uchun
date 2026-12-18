import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '../../utils/helpers';
import { useT } from '../../i18n';

const pageWindow = (page, count) => {
  if (count <= 7) return Array.from({ length: count }, (_, i) => i + 1);
  const pages = new Set([1, count, page - 1, page, page + 1].filter((p) => p >= 1 && p <= count));
  const sorted = [...pages].sort((a, b) => a - b);
  return sorted.flatMap((p, i) => (i > 0 && p - sorted[i - 1] > 1 ? ['…', p] : [p]));
};

export default function Pagination({ page, pageCount, total, pageSize, onChange }) {
  const t = useT();
  if (total === 0) return null;
  const from = (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);
  return (
    <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-100 px-5 py-3.5 text-sm dark:border-slate-800 sm:flex-row">
      <p className="text-muted">
        {t('Showing {from}–{to} of {total}', { from, to, total })}
      </p>
      {pageCount > 1 && (
        <div className="flex items-center gap-1">
          <button className="icon-btn disabled:opacity-40" disabled={page === 1} onClick={() => onChange(page - 1)} aria-label={t('Previous page')}>
            <ChevronLeft className="h-4 w-4" />
          </button>
          {pageWindow(page, pageCount).map((p, i) =>
            p === '…' ? (
              <span key={`gap${i}`} className="px-1 text-slate-400">…</span>
            ) : (
            <button
              key={p}
              onClick={() => onChange(p)}
              className={cn(
                'h-9 min-w-9 rounded-lg px-2 text-sm font-medium transition',
                p === page ? 'bg-brand-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
              )}
            >
              {p}
            </button>
            )
          )}
          <button className="icon-btn disabled:opacity-40" disabled={page === pageCount} onClick={() => onChange(page + 1)} aria-label={t('Next page')}>
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
