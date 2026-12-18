import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { CalendarClock, MapPin, ArrowRight } from 'lucide-react';
import EmptyState from '../common/EmptyState';
import { colorByKey } from '../../utils/constants';
import { DAYS, dayIndex, formatTime, timeToMinutes, cn } from '../../utils/helpers';
import { useT } from '../../i18n';

/** Next lessons from "now", wrapping around the week. */
export function getUpcomingLessons(lessons, limit = 5) {
  const now = new Date();
  const today = dayIndex(now);
  const nowMin = now.getHours() * 60 + now.getMinutes();
  return lessons
    .map((l) => {
      let offset = (l.day - today + 7) % 7;
      if (offset === 0 && timeToMinutes(l.end) <= nowMin) offset = 7;
      return { ...l, offset, live: offset === 0 && timeToMinutes(l.start) <= nowMin };
    })
    .sort((a, b) => a.offset - b.offset || timeToMinutes(a.start) - timeToMinutes(b.start))
    .slice(0, limit);
}

const whenLabel = (t, offset, day) => t(offset === 0 ? 'Today' : offset === 1 ? 'Tomorrow' : DAYS[day]);

export default function UpcomingLessons({ lessons, classById }) {
  const upcoming = useMemo(() => getUpcomingLessons(lessons), [lessons]);
  const t = useT();

  return (
    <div className="card">
      <div className="card-header">
        <h3 className="card-title">{t('Upcoming lessons')}</h3>
        <Link to="/timetable" className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700 dark:text-brand-400">
          {t('Timetable')} <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
      {upcoming.length === 0 ? (
        <EmptyState compact icon={CalendarClock} title={t('Nothing scheduled')} description={t('Add lessons to your weekly timetable.')} />
      ) : (
        <ul className="space-y-2.5 p-4">
          {upcoming.map((l) => {
            const color = colorByKey(classById[l.classId]?.color);
            return (
              <li key={l.id} className={cn('flex items-center gap-3.5 rounded-xl border-l-[3px] p-3 transition hover:translate-x-0.5', color.bg, color.border)}>
                <div className="w-16 shrink-0 text-center">
                  <p className="text-xs font-semibold uppercase text-muted">{whenLabel(t, l.offset, l.day)}</p>
                  <p className="text-sm font-bold text-strong">{formatTime(l.start)}</p>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-strong">{l.title}</p>
                  <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-muted">
                    <MapPin className="h-3 w-3" /> {l.location || t('No room')} · {formatTime(l.start)}–{formatTime(l.end)}
                  </p>
                </div>
                {l.live && (
                  <span className="flex items-center gap-1.5 rounded-full bg-rose-500 px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" /> {t('Live')}
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
