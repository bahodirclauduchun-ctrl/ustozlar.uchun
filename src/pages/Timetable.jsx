import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Plus, CalendarDays, Clock, BookOpen, Layers } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import Button from '../components/common/Button';
import EmptyState from '../components/common/EmptyState';
import { Select } from '../components/common/FormField';
import WeekGrid from '../components/timetable/WeekGrid';
import DayList from '../components/timetable/DayList';
import LessonFormModal from '../components/timetable/LessonFormModal';
import { useData } from '../context/DataContext';
import useLookups from '../hooks/useLookups';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { colorByKey } from '../utils/constants';
import { timeToMinutes, round, cn, DAYS } from '../utils/helpers';
import { useT } from '../i18n';
import { PageLoader } from '../components/common/Loaders';

export default function Timetable() {
  const t = useT();
  useDocumentTitle(t('Timetable'));
  const { lessons, classes, loading } = useData();
  const { classById } = useLookups();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const [classFilter, setClassFilter] = useState('');
  const [modal, setModal] = useState({ open: false, lesson: null, preset: null });

  useEffect(() => {
    if (params.get('new') === '1') {
      setModal({ open: true, lesson: null, preset: null });
      setParams({}, { replace: true });
    }
  }, [params, setParams]);

  const visible = useMemo(() => lessons.filter((l) => !classFilter || l.classId === classFilter), [lessons, classFilter]);

  const hours = round(visible.reduce((n, l) => n + (timeToMinutes(l.end) - timeToMinutes(l.start)) / 60, 0), 1);
  const busiest = useMemo(() => {
    const per = Array(7).fill(0);
    visible.forEach((l) => per[l.day]++);
    const max = Math.max(...per);
    return max ? t(DAYS[per.indexOf(max)]) : '—';
  }, [visible, t]);

  // Legend: one chip per subject (color comes from the class).
  const legend = useMemo(() => {
    const seen = new Map();
    lessons.forEach((l) => {
      if (!seen.has(l.subject)) seen.set(l.subject, colorByKey(classById[l.classId]?.color));
    });
    return [...seen.entries()];
  }, [lessons, classById]);

  // When a class filter is active, new lessons default to that class.
  const openCreate = (slot) => {
    const c = classById[classFilter];
    const classDefaults = c ? { classId: c.id, subject: c.subject, title: c.name, location: c.room } : {};
    setModal({ open: true, lesson: null, preset: { ...slot, ...classDefaults } });
  };

  if (loading) return <PageLoader />;

  return (
    <>
      <PageHeader
        title={t('Timetable')}
        description={t('Your weekly teaching schedule. Click an empty slot to add a lesson.')}
        breadcrumbs={[{ label: t('Dashboard'), to: '/dashboard' }, { label: t('Timetable') }]}
        actions={<Button icon={Plus} onClick={() => openCreate({})} disabled={!classes.length}>{t('Add lesson')}</Button>}
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        {[
          { label: t('Lessons per week'), value: visible.length, icon: Layers },
          { label: t('Teaching hours'), value: t('{n}h', { n: hours }), icon: Clock },
          { label: t('Busiest day'), value: busiest, icon: CalendarDays },
        ].map(({ label, value, icon: Icon }) => (
          <div key={label} className="card flex items-center gap-4 p-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-300">
              <Icon className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xl font-bold text-strong">{value}</p>
              <p className="text-xs text-muted">{label}</p>
            </div>
          </div>
        ))}
      </div>

      {classes.length === 0 ? (
        <div className="card">
          <EmptyState icon={BookOpen} title={t('Create a class first')} description={t('Lessons are scheduled for your classes.')} action={<Button onClick={() => navigate('/classes?new=1')}>{t('Create class')}</Button>} />
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="flex flex-col gap-3 border-b border-slate-100 p-4 dark:border-slate-800 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap gap-2">
              {legend.map(([subject, color]) => (
                <span key={subject} className={cn('inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium', color.bg, color.text)}>
                  <span className={cn('h-2 w-2 rounded-full', color.dot)} />
                  {t(subject)}
                </span>
              ))}
            </div>
            <Select value={classFilter} onChange={(e) => setClassFilter(e.target.value)} placeholder={t('All classes')} options={classes.map((c) => ({ value: c.id, label: c.name }))} containerClassName="lg:w-56" />
          </div>

          <div className="hidden md:block">
            <WeekGrid lessons={visible} classById={classById} onSelect={(l) => setModal({ open: true, lesson: l, preset: null })} onCreate={openCreate} />
          </div>
          <div className="md:hidden">
            <DayList lessons={visible} classById={classById} onSelect={(l) => setModal({ open: true, lesson: l, preset: null })} onCreate={openCreate} />
          </div>

          {visible.length === 0 && (
            <div className="hidden border-t border-slate-100 py-4 text-center text-sm text-muted dark:border-slate-800 md:block">
              {t('No lessons yet — click any slot in the grid to schedule one.')}
            </div>
          )}
        </div>
      )}

      <LessonFormModal open={modal.open} lesson={modal.lesson} preset={modal.preset} onClose={() => setModal({ open: false, lesson: null, preset: null })} />
    </>
  );
}
