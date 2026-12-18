import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Plus, Users, Filter, UserCheck, UserX, Download, ArrowUpDown } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import Button from '../components/common/Button';
import SearchInput from '../components/common/SearchInput';
import { Select } from '../components/common/FormField';
import EmptyState from '../components/common/EmptyState';
import Pagination from '../components/common/Pagination';
import { TableSkeleton } from '../components/common/Loaders';
import StudentTable from '../components/students/StudentTable';
import StudentFormModal from '../components/students/StudentFormModal';
import { useData } from '../context/DataContext';
import { useConfirm } from '../context/ConfirmContext';
import { useToast } from '../context/ToastContext';
import useLookups from '../hooks/useLookups';
import useDebounce from '../hooks/useDebounce';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { useT } from '../i18n';
import { STUDENT_STATUSES } from '../utils/constants';

const PAGE_SIZE = 10;

const SORTS = {
  name: { label: 'Name (A–Z)', fn: (a, b) => a.fullName.localeCompare(b.fullName) },
  newest: { label: 'Newest enrolled', fn: (a, b) => b.enrollmentDate.localeCompare(a.enrollmentDate) },
  oldest: { label: 'Oldest enrolled', fn: (a, b) => a.enrollmentDate.localeCompare(b.enrollmentDate) },
};

export default function Students() {
  const t = useT();
  useDocumentTitle(t('My Students'));
  const { students, classes, deleteStudent, loading } = useData();
  const { classById } = useLookups();
  const confirm = useConfirm();
  const toast = useToast();
  const [params, setParams] = useSearchParams();

  const [query, setQuery] = useState(params.get('q') ?? '');
  const [classFilter, setClassFilter] = useState(params.get('class') ?? '');
  const [statusFilter, setStatusFilter] = useState('');
  const [sort, setSort] = useState('name');
  const [page, setPage] = useState(1);
  const [modal, setModal] = useState({ open: params.get('new') === '1', student: null });
  const debounced = useDebounce(query);

  // Consume one-shot query params (?new=1, ?q=) coming from quick actions / global search.
  useEffect(() => {
    if (params.get('new') === '1') setModal({ open: true, student: null });
    if (params.get('q') !== null) setQuery(params.get('q'));
    if (params.has('new') || params.has('q')) {
      params.delete('new');
      params.delete('q');
      setParams(params, { replace: true });
    }
  }, [params, setParams]);

  useEffect(() => setPage(1), [debounced, classFilter, statusFilter, sort]);

  const filtered = useMemo(() => {
    const term = debounced.trim().toLowerCase();
    return students
      .filter((s) => !term || [s.fullName, s.email, s.phone].some((v) => v?.toLowerCase().includes(term)))
      .filter((s) => !classFilter || (classFilter === 'none' ? !s.classId : s.classId === classFilter))
      .filter((s) => !statusFilter || s.status === statusFilter)
      .sort(SORTS[sort].fn);
  }, [students, debounced, classFilter, statusFilter, sort]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const visible = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const activeCount = students.filter((s) => s.status === 'active').length;
  const hasFilters = query || classFilter || statusFilter;

  const handleDelete = async (s) => {
    const ok = await confirm({
      title: t('Delete {name}?', { name: s.fullName }),
      message: t('This permanently removes the student along with their grades and attendance marks. This cannot be undone.'),
      confirmText: t('Delete student'),
    });
    if (!ok) return;
    try {
      await deleteStudent(s.id);
      toast.success(t('Student deleted'), t('{name} was removed from your roster.', { name: s.fullName }));
    } catch (e) {
      toast.error(t('Could not delete student'), t(e.message));
    }
  };

  const exportCSV = () => {
    const rows = [[t('Full name'), t('Email'), t('Phone number'), t('Class'), t('Enrollment date'), t('Status')]];
    filtered.forEach((s) => rows.push([s.fullName, s.email, s.phone, classById[s.classId]?.name ?? '', s.enrollmentDate, t(STUDENT_STATUSES[s.status]?.label)]));
    const csv = '﻿' + rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: 'students.csv' });
    a.click();
    URL.revokeObjectURL(url);
    toast.success(t('Export ready'), t('{n} students exported to CSV.', { n: filtered.length }));
  };

  const resetFilters = () => {
    setQuery('');
    setClassFilter('');
    setStatusFilter('');
  };

  return (
    <>
      <PageHeader
        title={t('My Students')}
        description={t('{n} students · {a} active', { n: students.length, a: activeCount })}
        breadcrumbs={[{ label: t('Dashboard'), to: '/dashboard' }, { label: t('Students') }]}
        actions={
          <>
            <Button variant="secondary" icon={Download} onClick={exportCSV} disabled={!filtered.length}>
              {t('Export')}
            </Button>
            <Button icon={Plus} onClick={() => setModal({ open: true, student: null })}>
              {t('Add student')}
            </Button>
          </>
        }
      />

      <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: t('Total'), value: students.length, icon: Users, cls: 'text-brand-600 bg-brand-50 dark:bg-brand-500/10' },
          { label: t('Active'), value: activeCount, icon: UserCheck, cls: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-500/10' },
          { label: t('Inactive / suspended'), value: students.filter((s) => ['inactive', 'suspended'].includes(s.status)).length, icon: UserX, cls: 'text-rose-600 bg-rose-50 dark:bg-rose-500/10' },
          { label: t('Unassigned'), value: students.filter((s) => !s.classId).length, icon: Filter, cls: 'text-amber-600 bg-amber-50 dark:bg-amber-500/10' },
        ].map(({ label, value, icon: Icon, cls }) => (
          <div key={label} className="card flex items-center gap-3 p-4">
            <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${cls}`}>
              <Icon className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xl font-bold leading-none text-strong">{value}</p>
              <p className="mt-1 text-xs text-muted">{label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="card overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 dark:border-slate-800 lg:flex-row lg:items-center">
          <SearchInput value={query} onChange={setQuery} placeholder={t('Search by name, email or phone…')} className="lg:max-w-sm lg:flex-1" />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:ml-auto lg:flex">
            <Select
              value={classFilter}
              onChange={(e) => setClassFilter(e.target.value)}
              placeholder={t('All classes')}
              options={[...classes.map((c) => ({ value: c.id, label: c.name })), { value: 'none', label: t('Unassigned') }]}
              className="lg:w-48"
            />
            <Select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              placeholder={t('All statuses')}
              options={Object.entries(STUDENT_STATUSES).map(([value, s]) => ({ value, label: t(s.label) }))}
              className="lg:w-40"
            />
            <Select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              icon={ArrowUpDown}
              options={Object.entries(SORTS).map(([value, s]) => ({ value, label: t(s.label) }))}
              className="lg:w-48"
            />
          </div>
        </div>

        {loading ? (
          <TableSkeleton />
        ) : filtered.length === 0 ? (
          students.length === 0 ? (
            <EmptyState
              icon={Users}
              title={t('No students yet')}
              description={t('Add your first student to start tracking attendance and grades.')}
              action={<Button icon={Plus} onClick={() => setModal({ open: true, student: null })}>{t('Add student')}</Button>}
            />
          ) : (
            <EmptyState
              icon={Filter}
              title={t('No matching students')}
              description={t('Try a different search term or clear the filters.')}
              action={hasFilters && <Button variant="secondary" onClick={resetFilters}>{t('Clear filters')}</Button>}
            />
          )
        ) : (
          <>
            <StudentTable students={visible} classById={classById} onEdit={(s) => setModal({ open: true, student: s })} onDelete={handleDelete} />
            <Pagination page={page} pageCount={pageCount} total={filtered.length} pageSize={PAGE_SIZE} onChange={setPage} />
          </>
        )}
      </div>

      <StudentFormModal open={modal.open} student={modal.student} onClose={() => setModal({ open: false, student: null })} />
    </>
  );
}
