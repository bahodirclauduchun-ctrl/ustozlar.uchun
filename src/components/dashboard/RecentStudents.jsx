import { Link } from 'react-router-dom';
import { ArrowRight, UserPlus } from 'lucide-react';
import Avatar from '../common/Avatar';
import Badge from '../common/Badge';
import EmptyState from '../common/EmptyState';
import { STUDENT_STATUSES } from '../../utils/constants';
import { formatDate } from '../../utils/helpers';
import { useT } from '../../i18n';

export default function RecentStudents({ students, classById }) {
  const t = useT();
  const recent = [...students].sort((a, b) => (b.createdAt ?? '').localeCompare(a.createdAt ?? '')).slice(0, 5);
  return (
    <div className="card">
      <div className="card-header">
        <h3 className="card-title">{t('Recently added students')}</h3>
        <Link to="/students" className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700 dark:text-brand-400">
          {t('View all')} <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
      {recent.length === 0 ? (
        <EmptyState compact icon={UserPlus} title={t('No students yet')} description={t('Add your first student to get started.')} />
      ) : (
        <ul className="divide-y divide-slate-100 dark:divide-slate-800">
          {recent.map((s) => (
            <li key={s.id}>
              <Link to={`/students/${s.id}`} className="flex items-center gap-3 px-5 py-3 transition hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                <Avatar name={s.fullName} src={s.photo} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-strong">{s.fullName}</p>
                  <p className="truncate text-xs text-muted">
                    {classById[s.classId]?.name ?? t('Unassigned')} · {t('joined {date}', { date: formatDate(s.enrollmentDate, { month: 'short', day: 'numeric' }) })}
                  </p>
                </div>
                <Badge tone={STUDENT_STATUSES[s.status]?.tone} dot>
                  {t(STUDENT_STATUSES[s.status]?.label)}
                </Badge>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
