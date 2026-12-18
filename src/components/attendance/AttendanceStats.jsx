import { Percent } from 'lucide-react';
import { ATTENDANCE_STATUSES } from '../../utils/constants';
import { rateFromCounts } from '../../utils/stats';
import { useT } from '../../i18n';

export default function AttendanceStats({ counts, total }) {
  const rate = rateFromCounts(counts);
  const t = useT();
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
      {['present', 'absent', 'late', 'excused'].map((key) => {
        const s = ATTENDANCE_STATUSES[key];
        const Icon = s.icon;
        return (
          <div key={key} className="card relative overflow-hidden p-4">
            <span className="absolute inset-x-0 top-0 h-1" style={{ background: s.color }} />
            <div className="flex items-center gap-1.5 text-xs font-medium text-muted">
              <Icon className="h-4 w-4" style={{ color: s.color }} /> {t(s.label)}
            </div>
            <p className="mt-2 text-2xl font-bold text-strong">
              {counts[key]}
              <span className="ml-1 text-sm font-medium text-muted">/ {total}</span>
            </p>
          </div>
        );
      })}
      <div className="card relative col-span-2 overflow-hidden bg-gradient-to-br from-brand-600 to-blue-600 p-4 text-white sm:col-span-1">
        <div className="flex items-center gap-1.5 text-xs font-medium text-white/80">
          <Percent className="h-4 w-4" /> {t('Attendance rate')}
        </div>
        <p className="mt-2 text-2xl font-bold">{rate === null ? '—' : `${rate}%`}</p>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/20">
          <div className="h-full rounded-full bg-white transition-all duration-500" style={{ width: `${rate ?? 0}%` }} />
        </div>
      </div>
    </div>
  );
}
