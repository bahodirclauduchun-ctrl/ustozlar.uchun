import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Pencil, Trash2, UserPlus, Clock, MapPin, Users, ClipboardCheck, GraduationCap, CalendarDays, UserMinus, ArrowLeft, SearchX, Plus } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import Avatar from '../components/common/Avatar';
import EmptyState from '../components/common/EmptyState';
import SearchInput from '../components/common/SearchInput';
import ClassFormModal from '../components/classes/ClassFormModal';
import { PageLoader } from '../components/common/Loaders';
import { useT } from '../i18n';
import AddStudentsModal from '../components/classes/AddStudentsModal';
import StudentFormModal from '../components/students/StudentFormModal';
import { useData } from '../context/DataContext';
import useClassStats from '../hooks/useClassStats';
import useClassActions from '../hooks/useClassActions';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { CLASS_STATUSES, STUDENT_STATUSES, colorByKey } from '../utils/constants';
import { studentAttendance, studentAverage } from '../utils/stats';
import { DAYS, formatTime, formatDate, gradeTone, cn } from '../utils/helpers';

export default function ClassDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { classes, loading, lessons, attendance, grades } = useData();
  const t = useT();
  const stats = useClassStats();
  const { confirmDeleteClass, confirmRemoveStudent } = useClassActions();
  const [editOpen, setEditOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [newStudentOpen, setNewStudentOpen] = useState(false);
  const [query, setQuery] = useState('');

  const cls = classes.find((c) => c.id === id);
  useDocumentTitle(cls?.name ?? t('Class'));
  const s = stats[id];

  const rows = useMemo(() => {
    if (!s) return [];
    const term = query.toLowerCase();
    return s.roster
      .filter((st) => !term || st.fullName.toLowerCase().includes(term))
      .map((st) => ({ ...st, att: studentAttendance(attendance.filter((a) => a.classId === id), st.id).rate, avg: studentAverage(grades, st.id) }))
      .sort((a, b) => a.fullName.localeCompare(b.fullName));
  }, [s, query, attendance, grades, id]);

  if (!cls && loading) return <PageLoader />;

  if (!cls) {
    return (
      <div className="card">
        <EmptyState icon={SearchX} title={t('Class not found')} description={t('It may have been deleted.')} action={<Button icon={ArrowLeft} onClick={() => navigate('/classes')}>{t('Back to classes')}</Button>} />
      </div>
    );
  }

  const color = colorByKey(cls.color);
  const classLessons = lessons.filter((l) => l.classId === id).sort((a, b) => a.day - b.day || a.start.localeCompare(b.start));
  const lastSession = attendance.filter((a) => a.classId === id).sort((a, b) => b.date.localeCompare(a.date))[0];

  return (
    <>
      <PageHeader
        title={cls.name}
        breadcrumbs={[{ label: t('Classes'), to: '/classes' }, { label: cls.name }]}
        actions={
          <>
            <Button variant="danger-soft" icon={Trash2} onClick={async () => (await confirmDeleteClass(cls, s.roster.length)) && navigate('/classes')}>{t('Delete')}</Button>
            <Button variant="secondary" icon={Pencil} onClick={() => setEditOpen(true)}>{t('Edit')}</Button>
            <Button icon={UserPlus} onClick={() => setAddOpen(true)}>{t('Add students')}</Button>
          </>
        }
      />

      <div className={cn('relative mb-6 overflow-hidden rounded-2xl bg-gradient-to-br p-6 text-white shadow-lift sm:p-8', color.grad)}>
        <div className="absolute -right-10 -top-16 h-56 w-56 rounded-full bg-white/10" />
        <div className="absolute -bottom-20 right-40 h-40 w-40 rounded-full bg-white/10" />
        <div className="relative grid gap-6 lg:grid-cols-[1fr,auto] lg:items-end">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-semibold backdrop-blur">{cls.subject}</span>
              <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-semibold backdrop-blur">{t(CLASS_STATUSES[cls.status]?.label)}</span>
            </div>
            <p className="mt-4 max-w-2xl text-white/85">{cls.description || t('No description yet.')}</p>
            <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/90">
              <span className="flex items-center gap-2"><Clock className="h-4 w-4" />{cls.schedule}</span>
              <span className="flex items-center gap-2"><MapPin className="h-4 w-4" />{cls.room || t('No room')}</span>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: t('Students'), value: s.roster.length, icon: Users },
              { label: t('Attendance'), value: s.attendanceRate !== null ? `${Math.round(s.attendanceRate)}%` : '—', icon: ClipboardCheck },
              { label: t('Avg. grade'), value: s.average !== null ? `${Math.round(s.average)}%` : '—', icon: GraduationCap },
            ].map(({ label, value, icon: Icon }) => (
              <div key={label} className="rounded-xl bg-white/15 px-4 py-3 backdrop-blur">
                <Icon className="h-4 w-4 text-white/70" />
                <p className="mt-1.5 text-2xl font-bold">{value}</p>
                <p className="text-xs text-white/70">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="card overflow-hidden xl:col-span-2">
          <div className="card-header flex-wrap">
            <h3 className="card-title">{t('Students')} <span className="ml-1 text-sm font-medium text-muted">({s.roster.length})</span></h3>
            <SearchInput value={query} onChange={setQuery} placeholder={t('Search roster…')} className="w-full sm:w-60" />
          </div>
          {s.roster.length === 0 ? (
            <EmptyState
              icon={Users}
              title={t('No students in this class')}
              description={t('Add existing students or enroll a new one.')}
              action={
                <div className="flex gap-2">
                  <Button variant="secondary" icon={Plus} onClick={() => setNewStudentOpen(true)}>{t('New student')}</Button>
                  <Button icon={UserPlus} onClick={() => setAddOpen(true)}>{t('Add students')}</Button>
                </div>
              }
            />
          ) : rows.length === 0 ? (
            <EmptyState compact icon={SearchX} title={t('No matches')} />
          ) : (
            <div className="overflow-x-auto">
              <table className="table">
                <thead><tr><th>{t('Student')}</th><th>{t('Status')}</th><th>{t('Attendance')}</th><th>{t('Average')}</th><th className="text-right">{t('Actions')}</th></tr></thead>
                <tbody>
                  {rows.map((st) => (
                    <tr key={st.id}>
                      <td>
                        <Link to={`/students/${st.id}`} className="flex items-center gap-3">
                          <Avatar name={st.fullName} src={st.photo} />
                          <div>
                            <p className="font-semibold text-strong hover:text-brand-600">{st.fullName}</p>
                            <p className="text-xs text-muted">{st.email}</p>
                          </div>
                        </Link>
                      </td>
                      <td><Badge tone={STUDENT_STATUSES[st.status]?.tone} dot>{t(STUDENT_STATUSES[st.status]?.label)}</Badge></td>
                      <td>
                        {st.att === null ? <span className="text-muted">—</span> : (
                          <div className="flex items-center gap-2">
                            <div className="h-1.5 w-20 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                              <div className={cn('h-full rounded-full', st.att >= 85 ? 'bg-emerald-500' : st.att >= 70 ? 'bg-amber-500' : 'bg-rose-500')} style={{ width: `${st.att}%` }} />
                            </div>
                            <span className="text-xs font-semibold tabular-nums text-strong">{Math.round(st.att)}%</span>
                          </div>
                        )}
                      </td>
                      <td>{st.avg === null ? <span className="text-muted">—</span> : <Badge tone={gradeTone(st.avg)}>{st.avg}%</Badge>}</td>
                      <td className="text-right">
                        <Button size="sm" variant="ghost" icon={UserMinus} onClick={() => confirmRemoveStudent(st, cls)}>{t('Remove')}</Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">{t('Weekly schedule')}</h3>
              <Link to="/timetable" className="text-xs font-semibold text-brand-600 dark:text-brand-400">{t('Edit')}</Link>
            </div>
            {classLessons.length === 0 ? (
              <EmptyState compact icon={CalendarDays} title={t('No lessons scheduled')} action={<Button size="sm" variant="soft" onClick={() => navigate('/timetable?new=1')}>{t('Schedule a lesson')}</Button>} />
            ) : (
              <ul className="space-y-2 p-4">
                {classLessons.map((l) => (
                  <li key={l.id} className={cn('flex items-center justify-between rounded-xl border-l-[3px] px-3.5 py-2.5', color.bg, color.border)}>
                    <span className="text-sm font-semibold text-strong">{t(DAYS[l.day])}</span>
                    <span className="text-xs text-muted">{formatTime(l.start)} – {formatTime(l.end)} · {l.location}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="card p-5">
            <h3 className="card-title">{t('Quick links')}</h3>
            <div className="mt-4 grid gap-2">
              <Button variant="secondary" icon={ClipboardCheck} className="justify-start" onClick={() => navigate(`/attendance?class=${cls.id}`)}>{t('Take attendance')}</Button>
              <Button variant="secondary" icon={GraduationCap} className="justify-start" onClick={() => navigate(`/grades?class=${cls.id}`)}>{t('Open gradebook')}</Button>
            </div>
            <p className="mt-4 text-xs text-muted">
              {lastSession ? t('Last attendance taken {date} · {n} sessions total', { date: formatDate(lastSession.date), n: s.sessions }) : t('No attendance taken yet.')}
            </p>
          </div>
        </div>
      </div>

      <ClassFormModal open={editOpen} cls={cls} onClose={() => setEditOpen(false)} />
      <AddStudentsModal open={addOpen} cls={cls} onClose={() => setAddOpen(false)} onCreateNew={() => { setAddOpen(false); setNewStudentOpen(true); }} />
      <StudentFormModal open={newStudentOpen} defaultClassId={cls.id} onClose={() => setNewStudentOpen(false)} />
    </>
  );
}
