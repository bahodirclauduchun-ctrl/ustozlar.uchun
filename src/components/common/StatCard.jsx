import { TrendingUp, TrendingDown } from 'lucide-react';
import { cn } from '../../utils/helpers';

const TONES = {
  brand: 'from-brand-500 to-violet-500 shadow-brand-500/30',
  blue: 'from-sky-500 to-blue-600 shadow-blue-500/30',
  emerald: 'from-emerald-500 to-teal-600 shadow-emerald-500/30',
  amber: 'from-amber-500 to-orange-500 shadow-amber-500/30',
  rose: 'from-rose-500 to-pink-600 shadow-rose-500/30',
};

export default function StatCard({ label, value, icon: Icon, tone = 'brand', trend, trendSuffix = '', footer, className, style }) {
  const up = trend === undefined ? null : trend >= 0;
  return (
    <div className={cn('card card-hover group relative animate-rise overflow-hidden p-5', className)} style={style}>
      <div className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-gradient-to-br from-brand-500/5 to-transparent transition-transform duration-500 group-hover:scale-125" />
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-muted">{label}</p>
          <p className="mt-2 text-[28px] font-bold leading-none tracking-tight text-strong">{value}</p>
        </div>
        {Icon && (
          <div className={cn('flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-lg', TONES[tone])}>
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
      {(trend !== undefined || footer) && (
        <div className="mt-4 flex items-center gap-2 text-xs">
          {up !== null && (
            <span
              className={cn(
                'inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-md px-1.5 py-0.5 font-semibold',
                up ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300' : 'bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300'
              )}
            >
              {up ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
              {up ? '+' : ''}
              {trend}
              {trendSuffix}
            </span>
          )}
          <span className="truncate text-muted">{footer}</span>
        </div>
      )}
    </div>
  );
}
