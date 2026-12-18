import { useState } from 'react';
import { MapPin, Plus, CalendarX } from 'lucide-react';
import EmptyState from '../common/EmptyState';
import Button from '../common/Button';
import { colorByKey } from '../../utils/constants';
import { DAYS, DAYS_SHORT, dayIndex, formatTime, timeToMinutes, cn } from '../../utils/helpers';
import { useT } from '../../i18n';

/** Mobile-friendly single-day agenda view. */
export default function DayList({ lessons, classById, onSelect, onCreate }) {
  const t = useT();
  const [day, setDay] = useState(dayIndex());
  const items = lessons.filter((l) => Number(l.day) === day).sort((a, b) => timeToMinutes(a.start) - timeToMinutes(b.start));

  return (
    <div>
      <div className="no-scrollbar flex gap-1.5 overflow-x-auto border-b border-slate-100 p-3 dark:border-slate-800">
        {DAYS_SHORT.map((d, i) => {
          const count = lessons.filter((l) => Number(l.day) === i).length;
          return (
            <button
              key={d}
              onClick={() => setDay(i)}
              className={cn('flex min-w-[52px] flex-1 flex-col items-center rounded-xl px-2 py-2 text-xs font-semibold transition', i === day ? 'bg-brand-600 text-white shadow-glow' : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800')}
            >
              {t(d)}
              <span className={cn('mt-1 h-1.5 w-1.5 rounded-full', count ? (i === day ? 'bg-white' : 'bg-brand-400') : 'bg-transparent')} />
            </button>
          );
        })}
      </div>
      <div className="space-y-2.5 p-4">
        {items.length === 0 ? (
          <EmptyState compact icon={CalendarX} title={t('No lessons on {day}', { day: t(DAYS[day]) })} action={<Button size="sm" icon={Plus} onClick={() => onCreate({ day, start: '09:00', end: '10:00' })}>{t('Add lesson')}</Button>} />
        ) : (
          items.map((l) => {
            const color = colorByKey(classById[l.classId]?.color);
            return (
              <button key={l.id} onClick={() => onSelect(l)} className={cn('flex w-full items-stretch gap-3 rounded-xl border-l-4 p-3.5 text-left', color.bg, color.border)}>
                <div className="w-16 shrink-0">
                  <p className="text-sm font-bold text-strong">{formatTime(l.start)}</p>
                  <p className="text-xs text-muted">{formatTime(l.end)}</p>
                </div>
                <div className="min-w-0">
                  <p className={cn('truncate font-semibold', color.text)}>{l.title}</p>
                  <p className="text-xs text-muted">{t(l.subject)}</p>
                  <p className="mt-1 flex items-center gap-1 text-xs text-muted"><MapPin className="h-3 w-3" />{l.location || '—'}</p>
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}
