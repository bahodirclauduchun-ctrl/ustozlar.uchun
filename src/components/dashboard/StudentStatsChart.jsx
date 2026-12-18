import { useMemo, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { BarChart3 } from 'lucide-react';
import Tabs from '../common/Tabs';
import ChartTooltip from '../common/ChartTooltip';
import EmptyState from '../common/EmptyState';
import { colorByKey } from '../../utils/constants';
import { studentAverage } from '../../utils/stats';
import { average, round } from '../../utils/helpers';
import { useT } from '../../i18n';

export default function StudentStatsChart({ classes, students, grades }) {
  const [metric, setMetric] = useState('students');
  const t = useT();

  const data = useMemo(
    () =>
      classes.map((c) => {
        const roster = students.filter((s) => s.classId === c.id);
        const avgs = roster.map((s) => studentAverage(grades, s.id)).filter((v) => v !== null);
        return {
          name: c.name,
          short: c.name.length > 18 ? `${c.name.slice(0, 17)}…` : c.name,
          students: roster.length,
          active: roster.filter((s) => s.status === 'active').length,
          average: avgs.length ? round(average(avgs), 1) : 0,
          fill: colorByKey(c.color).hex,
        };
      }),
    [classes, students, grades]
  );

  const isAvg = metric === 'average';

  return (
    <div className="card">
      <div className="card-header flex-wrap">
        <div>
          <h3 className="card-title">{t('Student statistics')}</h3>
          <p className="mt-0.5 text-xs text-muted">{isAvg ? t('Average grade by class (%)') : t('Enrolled students by class')}</p>
        </div>
        <Tabs
          value={metric}
          onChange={setMetric}
          tabs={[
            { value: 'students', label: t('Enrollment') },
            { value: 'average', label: t('Avg. grade') },
          ]}
        />
      </div>
      <div className="h-72 px-2 pb-4 pt-5 sm:px-4">
        {data.length === 0 ? (
          <EmptyState compact icon={BarChart3} title={t('No classes yet')} description={t('Create a class to see statistics.')} />
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} layout="vertical" barCategoryGap="24%" margin={{ top: 0, right: 24, left: 8, bottom: 0 }}>
              <CartesianGrid horizontal={false} />
              <XAxis type="number" tickLine={false} axisLine={false} allowDecimals={false} domain={isAvg ? [0, 100] : [0, 'auto']} />
              <YAxis type="category" dataKey="short" tickLine={false} axisLine={false} width={120} interval={0} />
              <Tooltip
                cursor={{ fill: 'rgba(99,102,241,0.06)' }}
                content={
                  <ChartTooltip
                    labelFormatter={(_, p) => p?.[0]?.payload?.name}
                    formatter={(v) => (isAvg ? `${v}%` : v)}
                  />
                }
              />
              <Bar dataKey={metric} name={isAvg ? t('Average grade') : t('Students')} radius={[0, 6, 6, 0]} maxBarSize={26}>
                {data.map((d) => (
                  <Cell key={d.name} fill={d.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
