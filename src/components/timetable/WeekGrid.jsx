import { useEffect, useMemo, useState } from 'react';
import { MapPin, Plus } from 'lucide-react';
import { colorByKey } from '../../utils/constants';
import { DAYS_SHORT, DAYS, dayIndex, timeToMinutes, formatTime, cn } from '../../utils/helpers';
import { useT } from '../../i18n';

const HOUR_PX = 64;

/** Assign side-by-side lanes to overlapping lessons within one day. */
function layoutDay(dayLessons) {
  const sorted = [...dayLessons].sort((a, b) => timeToMinutes(a.start) - timeToMinutes(b.start));
  const laneEnds = [];
  const placed = sorted.map((l) => {
    const s = timeToMinutes(l.start);
    let lane = laneEnds.findIndex((end) => end <= s);
    if (lane === -1) lane = laneEnds.length;
    laneEnds[lane] = timeToMinutes(l.end);
    return { ...l, lane };
  });
  const lanes = Math.max(1, laneEnds.length);
  return placed.map((p) => ({ ...p, lanes }));
}

function useNowMinutes() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(t);
  }, []);
  return { minutes: now.getHours() * 60 + now.getMinutes(), day: dayIndex(now) };
}

export default function WeekGrid({ lessons, classById, onSelect, onCreate }) {
  const now = useNowMinutes();
  const t = useT();

  const [startHour, endHour] = useMemo(() => {
    if (!lessons.length) return [8, 17];
    const min = Math.min(...lessons.map((l) => timeToMinutes(l.start)));
    const max = Math.max(...lessons.map((l) => timeToMinutes(l.end)));
    return [Math.min(8, Math.floor(min / 60)), Math.max(17, Math.ceil(max / 60))];
  }, [lessons]);

  const hours = Array.from({ length: endHour - startHour }, (_, i) => startHour + i);
  const byDay = useMemo(() => DAYS.map((_, d) => layoutDay(lessons.filter((l) => Number(l.day) === d))), [lessons]);
  const nowTop = ((now.minutes - startHour * 60) / 60) * HOUR_PX;
  const showNow = now.minutes >= startHour * 60 && now.minutes <= endHour * 60;

  return (
    <div className="overflow-x-auto">
      <div className="min-w-[880px]">
        {/* Header */}
        <div className="sticky top-0 z-20 grid grid-cols-[64px,repeat(7,1fr)] border-b border-slate-100 bg-white dark:border-slate-800 dark:bg-slate-900">
          <div />
          {DAYS_SHORT.map((d, i) => (
            <div key={d} className="border-l border-slate-100 px-3 py-3 text-center dark:border-slate-800">
              <p className={cn('text-xs font-semibold uppercase tracking-wide', i === now.day ? 'text-brand-600 dark:text-brand-400' : 'text-muted')}>{t(d)}</p>
              <p className="mt-0.5 text-[11px] text-slate-400">{t('{n} lessons', { n: byDay[i].length })}</p>
              {i === now.day && <span className="mx-auto mt-1 block h-1 w-6 rounded-full bg-brand-500" />}
            </div>
          ))}
        </div>

        {/* Body */}
        <div className="relative grid grid-cols-[64px,repeat(7,1fr)] pt-3">
          <div>
            {hours.map((h) => (
              <div key={h} style={{ height: HOUR_PX }} className="relative pr-2 text-right">
                <span className="absolute -top-2 right-2 text-[11px] font-medium text-slate-400">{formatTime(`${h}:00`).replace(':00', '')}</span>
              </div>
            ))}
          </div>

          {byDay.map((dayLessons, d) => (
            <div key={d} className={cn('relative border-l border-slate-100 dark:border-slate-800', d === now.day && 'bg-brand-50/30 dark:bg-brand-500/[0.03]')}>
              {hours.map((h) => (
                <button
                  key={h}
                  style={{ height: HOUR_PX }}
                  onClick={() => onCreate({ day: d, start: `${String(h).padStart(2, '0')}:00`, end: `${String(h + 1).padStart(2, '0')}:00` })}
                  className="group flex w-full items-center justify-center border-t border-dashed border-slate-100 transition hover:bg-brand-50/50 dark:border-slate-800/70 dark:hover:bg-brand-500/5"
                  aria-label={`${t('Add lesson')} ${t(DAYS[d])} ${h}:00`}
                >
                  <Plus className="h-4 w-4 text-brand-400 opacity-0 transition group-hover:opacity-100" />
                </button>
              ))}

              {dayLessons.map((l) => {
                const color = colorByKey(classById[l.classId]?.color);
                const top = ((timeToMinutes(l.start) - startHour * 60) / 60) * HOUR_PX;
                const height = Math.max(28, ((timeToMinutes(l.end) - timeToMinutes(l.start)) / 60) * HOUR_PX - 4);
                const width = 100 / l.lanes;
                return (
                  <button
                    key={l.id}
                    onClick={() => onSelect(l)}
                    style={{ top: top + 2, height, left: `calc(${l.lane * width}% + 4px)`, width: `calc(${width}% - 8px)` }}
                    className="absolute z-10 overflow-hidden rounded-lg bg-white text-left shadow-sm ring-1 ring-black/[0.03] transition hover:z-20 hover:-translate-y-px hover:shadow-lift dark:bg-slate-900"
                  >
                    <span className={cn('absolute inset-0 border-l-[3px]', color.bg, color.border)} />
                    <span className="relative block px-2.5 py-1.5">
                    <p className={cn('truncate text-xs font-bold', color.text)}>{l.title}</p>
                    <p className="truncate text-[11px] text-slate-600 dark:text-slate-400">
                      {formatTime(l.start)} – {formatTime(l.end)}
                    </p>
                    {height > 56 && (
                      <p className="mt-0.5 flex items-center gap-1 truncate text-[11px] text-slate-500 dark:text-slate-400">
                        <MapPin className="h-3 w-3 shrink-0" />
                        {l.location || '—'}
                      </p>
                    )}
                    </span>
                  </button>
                );
              })}

              {d === now.day && showNow && (
                <div className="pointer-events-none absolute inset-x-0 z-30 flex items-center" style={{ top: nowTop }}>
                  <span className="-ml-1.5 h-3 w-3 rounded-full bg-rose-500 ring-2 ring-white dark:ring-slate-900" />
                  <span className="h-0.5 flex-1 bg-rose-500" />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
