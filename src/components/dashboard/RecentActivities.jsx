import { Users, BookOpen, ClipboardCheck, GraduationCap, CalendarDays, Activity } from 'lucide-react';
import EmptyState from '../common/EmptyState';
import { timeAgo, formatDate, cn } from '../../utils/helpers';
import { useT } from '../../i18n';

const ICONS = {
  student: { icon: Users, cls: 'bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-300' },
  class: { icon: BookOpen, cls: 'bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-300' },
  attendance: { icon: ClipboardCheck, cls: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-300' },
  grade: { icon: GraduationCap, cls: 'bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-300' },
  lesson: { icon: CalendarDays, cls: 'bg-sky-50 text-sky-600 dark:bg-sky-500/10 dark:text-sky-300' },
};

export function ActivityIcon({ type }) {
  const { icon: Icon, cls } = ICONS[type] ?? { icon: Activity, cls: 'bg-slate-100 text-slate-500' };
  return (
    <div className={cn('flex h-8 w-8 shrink-0 items-center justify-center rounded-lg', cls)}>
      <Icon className="h-4 w-4" />
    </div>
  );
}

/** Activities are stored as an action key + params so they render in the current language. */
export const activityText = (t, a) => {
  const params = { ...a.params };
  if (params.date) params.date = formatDate(params.date);
  return t(`activity.${a.action}`, params);
};

export default function RecentActivities({ activities, limit = 6 }) {
  const t = useT();
  return (
    <div className="card flex flex-col">
      <div className="card-header">
        <h3 className="card-title">{t('Recent activity')}</h3>
        <span className="text-xs text-muted">{t('{n} events', { n: activities.length })}</span>
      </div>
      {activities.length === 0 ? (
        <EmptyState compact icon={Activity} title={t('No activity yet')} description={t('Actions you take will show up here.')} />
      ) : (
        <ol className="relative flex-1 px-5 py-4">
          {activities.slice(0, limit).map((a, i, arr) => (
            <li key={a.id} className="relative flex gap-3 pb-4 last:pb-0">
              {i < arr.length - 1 && <span className="absolute left-4 top-9 h-[calc(100%-28px)] w-px bg-slate-200 dark:bg-slate-800" />}
              <ActivityIcon type={a.type} />
              <div className="min-w-0 pt-0.5">
                <p className="text-sm text-slate-700 dark:text-slate-300">{activityText(t, a)}</p>
                <p className="mt-0.5 text-xs text-muted">{timeAgo(a.at)}</p>
              </div>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
