import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, BookOpen, ClipboardCheck, GraduationCap, Plus, CalendarDays } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import StatCard from '../components/common/StatCard';
import Button from '../components/common/Button';
import { CardSkeleton, Skeleton } from '../components/common/Loaders';
import StudentStatsChart from '../components/dashboard/StudentStatsChart';
import AttendanceOverviewChart from '../components/dashboard/AttendanceOverviewChart';
import RecentActivities from '../components/dashboard/RecentActivities';
import UpcomingLessons from '../components/dashboard/UpcomingLessons';
import RecentStudents from '../components/dashboard/RecentStudents';
import QuickActions from '../components/dashboard/QuickActions';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import useLookups from '../hooks/useLookups';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { useT } from '../i18n';
import { mergeCounts, rateFromCounts, gradePercent } from '../utils/stats';
import { average, round, toISODate, addDays, letterGrade, formatDate } from '../utils/helpers';

const greetingKey = () => {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning, {name}' : h < 18 ? 'Good afternoon, {name}' : 'Good evening, {name}';
};

export default function Dashboard() {
  const t = useT();
  useDocumentTitle(t('Dashboard'));
  const navigate = useNavigate();
  const { user } = useAuth();
  const { students, classes, attendance, grades, lessons, activities, loading } = useData();
  const { classById } = useLookups();

  const stats = useMemo(() => {
    const today = toISODate();
    const monthAgo = toISODate(addDays(new Date(), -30));
    const twoMonthsAgo = toISODate(addDays(new Date(), -60));

    const todays = attendance.filter((a) => a.date === today);
    const pct = (list) => (list.length ? round(average(list.map(gradePercent)), 1) : null);
    const recentAvg = pct(grades.filter((g) => g.date >= monthAgo));
    const prevAvg = pct(grades.filter((g) => g.date >= twoMonthsAgo && g.date < monthAgo));

    return {
      activeStudents: students.filter((s) => s.status === 'active').length,
      newStudents: students.filter((s) => s.enrollmentDate >= monthAgo).length,
      activeClasses: classes.filter((c) => c.status === 'active').length,
      todayRate: rateFromCounts(mergeCounts(todays)),
      todayMarked: new Set(todays.map((a) => a.classId)).size,
      avgGrade: pct(grades),
      gradeTrend: recentAvg !== null && prevAvg !== null ? round(recentAvg - prevAvg, 1) : undefined,
    };
  }, [students, classes, attendance, grades]);

  const firstName = user?.fullName?.split(' ')[0] ?? '';
  const dateLabel = formatDate(toISODate(), { weekday: 'long', month: 'long', day: 'numeric' });

  return (
    <>
      <PageHeader
        title={t(greetingKey(), { name: firstName })}
        description={`${dateLabel} · ${t('Here’s what’s happening across your classes.')}`}
        actions={
          <>
            <Button variant="secondary" icon={CalendarDays} onClick={() => navigate('/timetable')}>
              {t('Timetable')}
            </Button>
            <Button icon={Plus} onClick={() => navigate('/students?new=1')}>
              {t('Add student')}
            </Button>
          </>
        }
      />

      {loading ? (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="card space-y-4 p-5">
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-7 w-16" />
                <Skeleton className="h-3 w-32" />
              </div>
            ))}
          </div>
          <div className="grid gap-6 xl:grid-cols-2">
            <CardSkeleton rows={5} />
            <CardSkeleton rows={5} />
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label={t('Total Students')}
              value={students.length}
              icon={Users}
              tone="brand"
              trend={stats.newStudents}
              footer={t('new this month · {n} active', { n: stats.activeStudents })}
            />
            <StatCard
              label={t('Total Classes')}
              value={classes.length}
              icon={BookOpen}
              tone="blue"
              footer={t('{a} active · {l} lessons / week', { a: stats.activeClasses, l: lessons.length })}
              style={{ animationDelay: '60ms' }}
            />
            <StatCard
              label={t("Today's Attendance")}
              value={stats.todayRate !== null ? `${stats.todayRate}%` : '—'}
              icon={ClipboardCheck}
              tone="emerald"
              footer={stats.todayMarked ? t('{n} classes marked today', { n: stats.todayMarked }) : t('Not taken yet today')}
              style={{ animationDelay: '120ms' }}
            />
            <StatCard
              label={t('Average Student Grade')}
              value={stats.avgGrade !== null ? `${stats.avgGrade}%` : '—'}
              icon={GraduationCap}
              tone="amber"
              trend={stats.gradeTrend}
              trendSuffix={` ${t('pts')}`}
              footer={stats.avgGrade !== null ? t('vs. last month · {g} avg', { g: letterGrade(stats.avgGrade) }) : t('No grades recorded')}
              style={{ animationDelay: '180ms' }}
            />
          </div>

          <QuickActions />

          <div className="grid gap-6 xl:grid-cols-2">
            <StudentStatsChart classes={classes} students={students} grades={grades} />
            <AttendanceOverviewChart attendance={attendance} />
          </div>

          <div className="grid gap-6 lg:grid-cols-2 xl:grid-cols-3">
            <UpcomingLessons lessons={lessons} classById={classById} />
            <RecentStudents students={students} classById={classById} />
            <div className="lg:col-span-2 xl:col-span-1">
              <RecentActivities activities={activities} />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
