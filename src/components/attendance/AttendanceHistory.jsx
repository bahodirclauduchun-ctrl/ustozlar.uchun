import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Pencil, Trash2, History, Users } from 'lucide-react';
import Badge from '../common/Badge';
import Avatar from '../common/Avatar';
import EmptyState from '../common/EmptyState';
import { ATTENDANCE_STATUSES } from '../../utils/constants';
import { countEntries, rateFromCounts, studentAttendance } from '../../utils/stats';
import { formatDate, cn } from '../../utils/helpers';
import { useT } from '../../i18n';

const rateTone = (r) => (r === null ? 'slate' : r >= 90 ? 'emerald' : r >= 75 ? 'blue' : r >= 60 ? 'amber' : 'rose');

export default function AttendanceHistory({ records, roster, classById, onEdit, onDelete }) {
  const t = useT();
  const sorted = useMemo(() => [...records].sort((a, b) => b.date.localeCompare(a.date)), [records]);
  const perStudent = useMemo(
    () => roster.map((s) => ({ ...s, ...studentAttendance(records, s.id) })).sort((a, b) => (a.rate ?? 101) - (b.rate ?? 101)),
    [roster, records]
  );

  if (sorted.length === 0) {
    return (
      <div className="card">
        <EmptyState icon={History} title={t('No attendance history')} description={t('Saved attendance sessions will appear here.')} />
      </div>
    );
  }

  return (
    <div className="grid gap-6 xl:grid-cols-5">
      <div className="card overflow-hidden xl:col-span-3">
        <div className="card-header">
          <h3 className="card-title">{t('Sessions')}</h3>
          <span className="text-xs text-muted">{t('{n} saved', { n: sorted.length })}</span>
        </div>
        <div className="max-h-[560px] overflow-auto">
          <table className="table">
            <thead className="sticky top-0 z-10">
              <tr><th>{t('Date')}</th><th>{t('Class')}</th><th>{t('Breakdown')}</th><th>{t('Rate')}</th><th className="text-right">{t('Actions')}</th></tr>
            </thead>
            <tbody>
              {sorted.map((r) => {
                const c = countEntries(r.entries);
                const rate = rateFromCounts(c);
                return (
                  <tr key={r.id}>
                    <td>
                      <p className="font-semibold text-strong">{formatDate(r.date, { weekday: 'short', month: 'short', day: 'numeric' })}</p>
                      <p className="text-xs text-muted">{formatDate(r.date, { year: 'numeric' })}</p>
                    </td>
                    <td className="text-slate-600 dark:text-slate-400">{classById[r.classId]?.name}</td>
                    <td>
                      <div className="flex h-2 w-32 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800" title={Object.keys(ATTENDANCE_STATUSES).map((k) => `${t(ATTENDANCE_STATUSES[k].label)}: ${c[k]}`).join(' · ')}>
                        {Object.entries(ATTENDANCE_STATUSES).map(([k, s]) => (
                          <span key={k} style={{ width: `${c.total ? (c[k] / c.total) * 100 : 0}%`, background: s.color }} />
                        ))}
                      </div>
                      <p className="mt-1 text-[11px] text-muted">
                        {t('Present')} {c.present} · {t('Late')} {c.late} · {t('Absent')} {c.absent} · {t('Excused')} {c.excused}
                      </p>
                    </td>
                    <td><Badge tone={rateTone(rate)}>{rate ?? '—'}%</Badge></td>
                    <td>
                      <div className="flex justify-end gap-0.5">
                        <button className="icon-btn" title={t('Edit')} onClick={() => onEdit(r)}><Pencil className="h-4 w-4" /></button>
                        <button className="icon-btn hover:!bg-rose-50 hover:!text-rose-600 dark:hover:!bg-rose-500/10" title={t('Delete')} onClick={() => onDelete(r)}><Trash2 className="h-4 w-4" /></button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card overflow-hidden xl:col-span-2">
        <div className="card-header">
          <h3 className="card-title">{t('Per-student attendance')}</h3>
          <span className="text-xs text-muted">{t('lowest first')}</span>
        </div>
        {perStudent.length === 0 ? (
          <EmptyState compact icon={Users} title={t('No students')} />
        ) : (
          <ul className="max-h-[560px] divide-y divide-slate-100 overflow-auto dark:divide-slate-800">
            {perStudent.map((s) => (
              <li key={s.id} className="flex items-center gap-3 px-5 py-3">
                <Avatar name={s.fullName} src={s.photo} size="xs" />
                <div className="min-w-0 flex-1">
                  <Link to={`/students/${s.id}`} className="block truncate text-sm font-medium text-strong hover:text-brand-600">{s.fullName}</Link>
                  <p className="text-[11px] text-muted">{t('Present')} {s.present} · {t('Late')} {s.late} · {t('Absent')} {s.absent} · {t('Excused')} {s.excused}</p>
                </div>
                <div className="w-24">
                  <div className="h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div className={cn('h-full rounded-full', (s.rate ?? 0) >= 85 ? 'bg-emerald-500' : (s.rate ?? 0) >= 70 ? 'bg-amber-500' : 'bg-rose-500')} style={{ width: `${s.rate ?? 0}%` }} />
                  </div>
                </div>
                <span className="w-12 text-right text-sm font-semibold tabular-nums text-strong">{s.rate === null ? '—' : `${Math.round(s.rate)}%`}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
