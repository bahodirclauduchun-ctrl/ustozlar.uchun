import { useMemo } from 'react';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LabelList } from 'recharts';
import { BarChart3, TrendingUp } from 'lucide-react';
import ChartTooltip from '../common/ChartTooltip';
import EmptyState from '../common/EmptyState';
import { gradePercent } from '../../utils/stats';
import { letterGrade, average, round, formatDate } from '../../utils/helpers';
import { useT } from '../../i18n';

export function GradeDistribution({ grades }) {
  const t = useT();
  const data = useMemo(() => {
    const buckets = { A: 0, B: 0, C: 0, D: 0, F: 0 };
    grades.forEach((g) => buckets[letterGrade(gradePercent(g))]++);
    return Object.entries(buckets).map(([letter, count]) => ({ letter, count }));
  }, [grades]);

  return (
    <div className="card">
      <div className="card-header">
        <div>
          <h3 className="card-title">{t('Grade distribution')}</h3>
          <p className="mt-0.5 text-xs text-muted">{t('Number of results per letter grade')}</p>
        </div>
      </div>
      <div className="h-60 px-2 pb-3 pt-5 sm:px-4">
        {grades.length === 0 ? (
          <EmptyState compact icon={BarChart3} title={t('No grades to chart')} />
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 16, right: 8, left: -18, bottom: 0 }} barCategoryGap="30%">
              <CartesianGrid vertical={false} />
              <XAxis dataKey="letter" tickLine={false} axisLine={false} tickMargin={8} />
              <YAxis tickLine={false} axisLine={false} allowDecimals={false} />
              <Tooltip cursor={{ fill: 'rgba(99,102,241,0.06)' }} content={<ChartTooltip labelFormatter={(l) => t('Grade {l}', { l })} />} />
              <Bar dataKey="count" name={t('Results')} fill="#6366f1" radius={[6, 6, 0, 0]} maxBarSize={52}>
                <LabelList dataKey="count" position="top" className="fill-slate-500 text-xs" />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}

export function PerformanceTrend({ grades, title, subtitle }) {
  const t = useT();
  const data = useMemo(() => {
    const byDate = {};
    grades.forEach((g) => (byDate[g.date] ??= []).push(gradePercent(g)));
    return Object.keys(byDate)
      .sort()
      .map((date) => ({ date, avg: round(average(byDate[date]), 1), n: byDate[date].length }));
  }, [grades]);

  return (
    <div className="card">
      <div className="card-header">
        <div>
          <h3 className="card-title">{title ?? t('Performance trend')}</h3>
          <p className="mt-0.5 text-xs text-muted">{subtitle ?? t('Average score by assessment date')}</p>
        </div>
      </div>
      <div className="h-60 px-2 pb-3 pt-5 sm:px-4">
        {data.length === 0 ? (
          <EmptyState compact icon={TrendingUp} title={t('No data yet')} />
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 8, right: 16, left: -18, bottom: 0 }}>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="date" tickLine={false} axisLine={false} tickMargin={8} minTickGap={20} tickFormatter={(d) => formatDate(d, { month: 'short', day: 'numeric' })} />
              <YAxis tickLine={false} axisLine={false} domain={[0, 100]} />
              <Tooltip
                cursor={{ stroke: '#6366f1', strokeDasharray: '4 4' }}
                content={<ChartTooltip labelFormatter={(d, p) => `${formatDate(d)} · ${t('{n} results', { n: p?.[0]?.payload?.n ?? 0 })}`} formatter={(v) => `${v}%`} />}
              />
              <Line type="monotone" dataKey="avg" name={t('Average')} stroke="#6366f1" strokeWidth={2} dot={{ r: 3.5, fill: '#6366f1', stroke: '#fff', strokeWidth: 2 }} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
