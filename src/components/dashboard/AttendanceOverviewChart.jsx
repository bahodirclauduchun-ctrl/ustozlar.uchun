import { useMemo } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { ClipboardCheck } from 'lucide-react';
import ChartTooltip from '../common/ChartTooltip';
import EmptyState from '../common/EmptyState';
import { ATTENDANCE_STATUSES } from '../../utils/constants';
import { mergeCounts, rateFromCounts } from '../../utils/stats';
import { formatDate } from '../../utils/helpers';
import { useT } from '../../i18n';

export default function AttendanceOverviewChart({ attendance }) {
  const t = useT();
  const { series, totals } = useMemo(() => {
    const byDate = {};
    attendance.forEach((r) => (byDate[r.date] ??= []).push(r));
    const dates = Object.keys(byDate).sort().slice(-12);
    const series = dates.map((date) => {
      const c = mergeCounts(byDate[date]);
      return { date, rate: rateFromCounts(c) ?? 0 };
    });
    const totals = mergeCounts(attendance.filter((r) => dates.includes(r.date)));
    return { series, totals };
  }, [attendance]);

  const overall = rateFromCounts(totals);

  return (
    <div className="card">
      <div className="card-header">
        <div>
          <h3 className="card-title">{t('Attendance overview')}</h3>
          <p className="mt-0.5 text-xs text-muted">{t('Daily attendance rate · last {n} lesson days', { n: series.length })}</p>
        </div>
        {overall !== null && (
          <div className="text-right">
            <p className="text-2xl font-bold leading-none text-strong">{overall}%</p>
            <p className="mt-1 text-xs text-muted">{t('average')}</p>
          </div>
        )}
      </div>
      {series.length === 0 ? (
        <EmptyState compact icon={ClipboardCheck} title={t('No attendance yet')} description={t('Saved attendance will be charted here.')} />
      ) : (
        <>
          <div className="h-52 px-2 pt-5 sm:px-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={series} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                <defs>
                  <linearGradient id="attFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#6366f1" stopOpacity={0.28} />
                    <stop offset="100%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} />
                <XAxis dataKey="date" tickLine={false} axisLine={false} tickMargin={10} tickFormatter={(d) => formatDate(d, { month: 'short', day: 'numeric' })} minTickGap={16} />
                <YAxis tickLine={false} axisLine={false} domain={[(min) => Math.max(0, Math.floor((min - 5) / 10) * 10), 100]} tickCount={5} allowDecimals={false} tickFormatter={(v) => `${v}%`} />
                <Tooltip
                  cursor={{ stroke: '#6366f1', strokeWidth: 1, strokeDasharray: '4 4' }}
                  content={<ChartTooltip labelFormatter={(d) => formatDate(d, { weekday: 'short', month: 'short', day: 'numeric' })} formatter={(v) => `${v}%`} />}
                />
                <Area type="monotone" dataKey="rate" name={t('Attendance')} stroke="#6366f1" strokeWidth={2} fill="url(#attFill)" activeDot={{ r: 5, strokeWidth: 2, stroke: '#fff' }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-px border-t border-slate-100 bg-slate-100 dark:border-slate-800 dark:bg-slate-800 sm:grid-cols-4">
            {Object.entries(ATTENDANCE_STATUSES).map(([key, s]) => {
              const Icon = s.icon;
              const pct = totals.total ? Math.round((totals[key] / totals.total) * 100) : 0;
              return (
                <div key={key} className="bg-white px-5 py-3.5 dark:bg-slate-900">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-muted">
                    <Icon className="h-3.5 w-3.5" style={{ color: s.color }} />
                    {t(s.label)}
                  </div>
                  <p className="mt-1 text-lg font-bold text-strong">
                    {totals[key]} <span className="text-xs font-medium text-muted">· {pct}%</span>
                  </p>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
