import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Plus, BookOpen, SearchX } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import Button from '../components/common/Button';
import SearchInput from '../components/common/SearchInput';
import Tabs from '../components/common/Tabs';
import EmptyState from '../components/common/EmptyState';
import { Skeleton } from '../components/common/Loaders';
import ClassCard from '../components/classes/ClassCard';
import ClassFormModal from '../components/classes/ClassFormModal';
import AddStudentsModal from '../components/classes/AddStudentsModal';
import { useData } from '../context/DataContext';
import useClassStats from '../hooks/useClassStats';
import useClassActions from '../hooks/useClassActions';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { useT } from '../i18n';
import { CLASS_STATUSES } from '../utils/constants';

export default function Classes() {
  const t = useT();
  useDocumentTitle(t('Classes'));
  const { classes, loading } = useData();
  const stats = useClassStats();
  const { confirmDeleteClass } = useClassActions();
  const [params, setParams] = useSearchParams();
  const [status, setStatus] = useState('all');
  const [query, setQuery] = useState('');
  const [form, setForm] = useState({ open: false, cls: null });
  const [manage, setManage] = useState(null);

  useEffect(() => {
    if (params.get('new') === '1') {
      setForm({ open: true, cls: null });
      setParams({}, { replace: true });
    }
  }, [params, setParams]);

  const filtered = useMemo(() => {
    const term = query.toLowerCase();
    return classes
      .filter((c) => status === 'all' || c.status === status)
      .filter((c) => !term || [c.name, c.subject, c.room].some((v) => v?.toLowerCase().includes(term)));
  }, [classes, status, query]);

  const tabs = [
    { value: 'all', label: t('All'), count: classes.length },
    ...Object.entries(CLASS_STATUSES).map(([value, s]) => ({ value, label: t(s.label), count: classes.filter((c) => c.status === value).length })),
  ];

  const totalStudents = Object.values(stats).reduce((n, s) => n + s.roster.length, 0);

  return (
    <>
      <PageHeader
        title={t('Classes')}
        description={t('{n} classes · {s} enrolled students', { n: classes.length, s: totalStudents })}
        breadcrumbs={[{ label: t('Dashboard'), to: '/dashboard' }, { label: t('Classes') }]}
        actions={<Button icon={Plus} onClick={() => setForm({ open: true, cls: null })}>{t('New class')}</Button>}
      />

      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Tabs tabs={tabs} value={status} onChange={setStatus} />
        <SearchInput value={query} onChange={setQuery} placeholder={t('Search classes…')} className="sm:w-72" />
      </div>

      {loading ? (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="card overflow-hidden">
              <Skeleton className="h-24 rounded-none" />
              <div className="space-y-3 p-5">
                <Skeleton className="h-5 w-40" />
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-16 w-full" />
              </div>
            </div>
          ))}
        </div>
      ) : classes.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={BookOpen}
            title={t('Create your first class')}
            description={t('Classes organize your students, attendance, grades and timetable.')}
            action={<Button icon={Plus} onClick={() => setForm({ open: true, cls: null })}>{t('New class')}</Button>}
          />
        </div>
      ) : filtered.length === 0 ? (
        <div className="card">
          <EmptyState icon={SearchX} title={t('No classes match')} description={t('Try another search or status filter.')} action={<Button variant="secondary" onClick={() => { setQuery(''); setStatus('all'); }}>{t('Reset filters')}</Button>} />
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((c) => (
            <ClassCard
              key={c.id}
              cls={c}
              roster={stats[c.id]?.roster ?? []}
              attendanceRate={stats[c.id]?.attendanceRate ?? null}
              average={stats[c.id]?.average ?? null}
              onEdit={() => setForm({ open: true, cls: c })}
              onDelete={() => confirmDeleteClass(c, stats[c.id]?.roster.length)}
              onManage={() => setManage(c)}
            />
          ))}
          <button
            onClick={() => setForm({ open: true, cls: null })}
            className="flex min-h-[320px] flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-slate-200 text-slate-500 transition hover:border-brand-400 hover:bg-brand-50/40 hover:text-brand-600 dark:border-slate-800 dark:hover:border-brand-500/50 dark:hover:bg-brand-500/5"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 dark:bg-slate-800"><Plus className="h-6 w-6" /></span>
            <span className="text-sm font-semibold">{t('Create a new class')}</span>
          </button>
        </div>
      )}

      <ClassFormModal open={form.open} cls={form.cls} onClose={() => setForm({ open: false, cls: null })} />
      <AddStudentsModal open={!!manage} cls={manage} onClose={() => setManage(null)} />
    </>
  );
}
