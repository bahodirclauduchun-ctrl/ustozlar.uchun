import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Plus, Pencil, Trash2, GraduationCap, Trophy, TrendingDown, Hash, Target, MessageSquare, SearchX, BookOpen, User } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import Button from '../components/common/Button';
import Avatar from '../components/common/Avatar';
import Badge from '../components/common/Badge';
import SearchInput from '../components/common/SearchInput';
import EmptyState from '../components/common/EmptyState';
import StatCard from '../components/common/StatCard';
import Pagination from '../components/common/Pagination';
import { Select } from '../components/common/FormField';
import GradeFormModal from '../components/grades/GradeFormModal';
import { GradeDistribution, PerformanceTrend } from '../components/grades/GradeCharts';
import { useData } from '../context/DataContext';
import { useConfirm } from '../context/ConfirmContext';
import { useToast } from '../context/ToastContext';
import useLookups from '../hooks/useLookups';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { useT } from '../i18n';
import { PageLoader } from '../components/common/Loaders';
import { gradePercent } from '../utils/stats';
import { average, round, formatDate, letterGrade, gradeTone } from '../utils/helpers';

const PAGE_SIZE = 12;

export default function Grades() {
  const t = useT();
  useDocumentTitle(t('Grades'));
  const { grades, classes, students, deleteGrade, loading } = useData();
  const { classById, studentById } = useLookups();
  const confirm = useConfirm();
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();

  const [classId, setClassId] = useState(params.get('class') ?? '');
  const [studentId, setStudentId] = useState('');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [modal, setModal] = useState({ open: false, grade: null });

  useEffect(() => {
    if (params.get('new') === '1') {
      setModal({ open: true, grade: null });
      setParams({}, { replace: true });
    }
  }, [params, setParams]);

  useEffect(() => setPage(1), [classId, studentId, query]);

  const roster = useMemo(
    () => students.filter((s) => !classId || s.classId === classId).sort((a, b) => a.fullName.localeCompare(b.fullName)),
    [students, classId]
  );

  const filtered = useMemo(() => {
    const term = query.toLowerCase();
    return grades
      .filter((g) => studentById[g.studentId])
      .filter((g) => !classId || g.classId === classId)
      .filter((g) => !studentId || g.studentId === studentId)
      .filter((g) => !term || g.title.toLowerCase().includes(term) || g.subject.toLowerCase().includes(term) || studentById[g.studentId]?.fullName.toLowerCase().includes(term))
      .sort((a, b) => b.date.localeCompare(a.date) || (b.createdAt ?? '').localeCompare(a.createdAt ?? ''));
  }, [grades, classId, studentId, query, studentById]);

  const stats = useMemo(() => {
    const pcts = filtered.map(gradePercent);
    return {
      avg: pcts.length ? round(average(pcts), 1) : null,
      max: pcts.length ? Math.max(...pcts) : null,
      min: pcts.length ? Math.min(...pcts) : null,
      passRate: pcts.length ? round((pcts.filter((p) => p >= 60).length / pcts.length) * 100) : null,
    };
  }, [filtered]);

  const handleDelete = async (g) => {
    const ok = await confirm({
      title: t('Delete this grade?'),
      message: t('“{title}” for {name} will be removed permanently.', { title: g.title, name: studentById[g.studentId]?.fullName ?? '' }),
      confirmText: 'Delete grade',
    });
    if (!ok) return;
    try {
      await deleteGrade(g.id);
      toast.success(t('Grade deleted'));
    } catch (err) {
      toast.error(t('Couldn’t delete grade'), t(err.message));
    }
  };

  const selectedStudent = studentById[studentId];
  const visible = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));

  if (loading) return <PageLoader />;

  return (
    <>
      <PageHeader
        title={t('Grades')}
        description={t('Record results, leave feedback and follow progress over time.')}
        breadcrumbs={[{ label: t('Dashboard'), to: '/dashboard' }, { label: t('Grades') }]}
        actions={<Button icon={Plus} onClick={() => setModal({ open: true, grade: null })} disabled={!classes.length}>{t('Add grade')}</Button>}
      />

      <div className="card mb-6 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-[1fr,1fr,1.3fr]">
        <Select
          icon={BookOpen}
          value={classId}
          onChange={(e) => {
            setClassId(e.target.value);
            setStudentId('');
          }}
          placeholder={t('All classes')}
          options={classes.map((c) => ({ value: c.id, label: c.name }))}
        />
        <Select icon={User} value={studentId} onChange={(e) => setStudentId(e.target.value)} placeholder={t('All students')} options={roster.map((s) => ({ value: s.id, label: s.fullName }))} />
        <SearchInput value={query} onChange={setQuery} placeholder={t('Search assessment, subject or student…')} className="sm:col-span-2 lg:col-span-1" />
      </div>

      {selectedStudent && (
        <div className="card mb-6 flex flex-wrap items-center gap-4 p-4">
          <Avatar name={selectedStudent.fullName} src={selectedStudent.photo} size="md" />
          <div className="flex-1">
            <p className="font-semibold text-strong">{selectedStudent.fullName}</p>
            <p className="text-sm text-muted">{classById[selectedStudent.classId]?.name ?? t('Unassigned')} · {t('{n} grades', { n: filtered.length })}</p>
          </div>
          <Button variant="secondary" size="sm" onClick={() => navigate(`/students/${selectedStudent.id}`)}>{t('View profile')}</Button>
        </div>
      )}

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label={t('Average score')} value={stats.avg !== null ? `${stats.avg}%` : '—'} icon={Target} tone="brand" footer={stats.avg !== null ? t('Letter grade {l}', { l: letterGrade(stats.avg) }) : t('No results')} />
        <StatCard label={t('Highest score')} value={stats.max !== null ? `${stats.max}%` : '—'} icon={Trophy} tone="emerald" footer={t('Best result in view')} />
        <StatCard label={t('Lowest score')} value={stats.min !== null ? `${stats.min}%` : '—'} icon={TrendingDown} tone="rose" footer={t('Needs attention')} />
        <StatCard label={t('Results recorded')} value={filtered.length} icon={Hash} tone="amber" footer={stats.passRate !== null ? t('{p}% passing (≥ 60%)', { p: stats.passRate }) : '—'} />
      </div>

      <div className="mb-6 grid gap-6 xl:grid-cols-2">
        <PerformanceTrend grades={filtered} subtitle={selectedStudent ? `${selectedStudent.fullName} · ${t('score by date')}` : undefined} />
        <GradeDistribution grades={filtered} />
      </div>

      <div className="card overflow-hidden">
        <div className="card-header">
          <h3 className="card-title">{t('Grade history')}</h3>
          <span className="text-xs text-muted">{t('{n} results', { n: filtered.length })}</span>
        </div>
        {grades.length === 0 ? (
          <EmptyState icon={GraduationCap} title={t('No grades yet')} description={t('Add your first grade to start tracking performance.')} action={<Button icon={Plus} onClick={() => setModal({ open: true, grade: null })}>{t('Add grade')}</Button>} />
        ) : filtered.length === 0 ? (
          <EmptyState icon={SearchX} title={t('No grades match your filters')} action={<Button variant="secondary" onClick={() => { setClassId(''); setStudentId(''); setQuery(''); }}>{t('Clear filters')}</Button>} />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr><th>{t('Student')}</th><th>{t('Subject')}</th><th>{t('Assessment')}</th><th>{t('Grade')}</th><th>{t('Date')}</th><th>{t('Comment')}</th><th className="text-right">{t('Actions')}</th></tr>
                </thead>
                <tbody>
                  {visible.map((g) => {
                    const s = studentById[g.studentId];
                    const pct = gradePercent(g);
                    return (
                      <tr key={g.id}>
                        <td>
                          <Link to={`/students/${s.id}`} className="flex items-center gap-2.5">
                            <Avatar name={s.fullName} src={s.photo} size="xs" />
                            <span className="font-medium text-strong hover:text-brand-600">{s.fullName}</span>
                          </Link>
                        </td>
                        <td className="text-slate-600 dark:text-slate-400">{t(g.subject)}</td>
                        <td>
                          <p className="font-medium text-strong">{g.title}</p>
                          <p className="text-xs text-muted">{t(g.type)}</p>
                        </td>
                        <td>
                          <div className="flex items-center gap-2">
                            <Badge tone={gradeTone(pct)}>{letterGrade(pct)}</Badge>
                            <span className="tabular-nums text-strong">{g.score}/{g.maxScore}</span>
                            <span className="text-xs text-muted">({pct}%)</span>
                          </div>
                        </td>
                        <td className="text-muted">{formatDate(g.date)}</td>
                        <td className="max-w-[240px]">
                          {g.comment ? (
                            <span className="flex items-center gap-1.5 truncate text-slate-600 dark:text-slate-400" title={g.comment}>
                              <MessageSquare className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                              <span className="truncate">{g.comment}</span>
                            </span>
                          ) : (
                            <span className="text-slate-400">—</span>
                          )}
                        </td>
                        <td>
                          <div className="flex justify-end gap-0.5">
                            <button className="icon-btn" title={t('Edit')} onClick={() => setModal({ open: true, grade: g })}><Pencil className="h-4 w-4" /></button>
                            <button className="icon-btn hover:!bg-rose-50 hover:!text-rose-600 dark:hover:!bg-rose-500/10" title={t('Delete')} onClick={() => handleDelete(g)}><Trash2 className="h-4 w-4" /></button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <Pagination page={page} pageCount={pageCount} total={filtered.length} pageSize={PAGE_SIZE} onChange={setPage} />
          </>
        )}
      </div>

      <GradeFormModal
        open={modal.open}
        grade={modal.grade}
        defaultClassId={classId}
        defaultStudentId={studentId}
        onClose={() => setModal({ open: false, grade: null })}
      />
    </>
  );
}
