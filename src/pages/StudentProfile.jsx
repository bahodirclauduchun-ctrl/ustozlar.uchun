import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import {
  Pencil, Trash2, Mail, Phone, Calendar, MapPin, User, Cake, BookOpen, Clock, ArrowLeft, GraduationCap,
  ClipboardCheck, StickyNote, Plus, UserX,
} from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import Button from '../components/common/Button';
import Avatar from '../components/common/Avatar';
import Badge from '../components/common/Badge';
import EmptyState from '../components/common/EmptyState';
import ChartTooltip from '../components/common/ChartTooltip';
import StudentFormModal from '../components/students/StudentFormModal';
import GradeFormModal from '../components/grades/GradeFormModal';
import { useData } from '../context/DataContext';
import { useConfirm } from '../context/ConfirmContext';
import { useToast } from '../context/ToastContext';
import useLookups from '../hooks/useLookups';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { STUDENT_STATUSES, ATTENDANCE_STATUSES, colorByKey } from '../utils/constants';
import { studentAttendance, studentAverage, gradePercent } from '../utils/stats';
import { formatDate, letterGrade, gradeTone, cn, DAYS, formatTime } from '../utils/helpers';
import { useT } from '../i18n';
import { PageLoader } from '../components/common/Loaders';

function InfoRow({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-3 py-2.5">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
        <Icon className="h-4 w-4" />
      </div>
      <div className="min-w-0">
        <p className="text-xs text-muted">{label}</p>
        <p className="break-words text-sm font-medium text-strong">{value || '—'}</p>
      </div>
    </div>
  );
}

function RateRing({ value, size = 112 }) {
  const t = useT();
  const r = (size - 12) / 2;
  const c = 2 * Math.PI * r;
  const pct = value ?? 0;
  const color = pct >= 90 ? '#10b981' : pct >= 75 ? '#6366f1' : pct >= 60 ? '#f59e0b' : '#f43f5e';
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} strokeWidth="10" className="fill-none stroke-slate-100 dark:stroke-slate-800" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          strokeWidth="10"
          fill="none"
          stroke={color}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c - (pct / 100) * c}
          style={{ transition: 'stroke-dashoffset .8s ease' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-bold text-strong">{value === null ? '—' : `${Math.round(value)}%`}</span>
        <span className="text-[11px] text-muted">{t('attendance')}</span>
      </div>
    </div>
  );
}

export default function StudentProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { students, attendance, grades, lessons, deleteStudent, removeFromClass, loading } = useData();
  const t = useT();
  const { classById, classSize } = useLookups();
  const confirm = useConfirm();
  const toast = useToast();
  const [editOpen, setEditOpen] = useState(false);
  const [gradeOpen, setGradeOpen] = useState(false);

  const student = students.find((s) => s.id === id);
  useDocumentTitle(student?.fullName ?? t('Student'));

  const att = useMemo(() => studentAttendance(attendance, id), [attendance, id]);
  const myGrades = useMemo(() => grades.filter((g) => g.studentId === id).sort((a, b) => a.date.localeCompare(b.date)), [grades, id]);
  const avg = studentAverage(grades, id);

  const timeline = useMemo(() => {
    const items = [
      ...myGrades.map((g) => ({ date: g.date, kind: 'grade', text: t('Received {score}% on “{title}”', { score: gradePercent(g), title: g.title }), tone: gradeTone(gradePercent(g)) })),
      ...att.history.slice(0, 15).map((h) => ({ date: h.date, kind: 'attendance', text: t('{status} · {cls}', { status: t(ATTENDANCE_STATUSES[h.status].label), cls: classById[h.classId]?.name ?? t('Class') }), status: h.status })),
    ];
    if (student) items.push({ date: student.enrollmentDate, kind: 'enroll', text: t('Enrolled') });
    return items.sort((a, b) => b.date.localeCompare(a.date)).slice(0, 7);
  }, [myGrades, att.history, classById, student, t]);

  if (!student && loading) return <PageLoader />;

  if (!student) {
    return (
      <div className="card">
        <EmptyState
          icon={UserX}
          title={t('Student not found')}
          description={t('This student may have been deleted.')}
          action={<Button icon={ArrowLeft} onClick={() => navigate('/students')}>{t('Back to students')}</Button>}
        />
      </div>
    );
  }

  const cls = classById[student.classId];
  const color = colorByKey(cls?.color);
  const classLessons = lessons.filter((l) => l.classId === student.classId);
  const status = STUDENT_STATUSES[student.status];

  const handleDelete = async () => {
    const ok = await confirm({ title: t('Delete {name}?', { name: student.fullName }), message: t('Their grades and attendance marks will be removed too. This cannot be undone.'), confirmText: t('Delete student') });
    if (!ok) return;
    try {
      await deleteStudent(student.id);
      toast.success(t('Student deleted'), t('{name} was removed from your roster.', { name: student.fullName }));
      navigate('/students');
    } catch (e) {
      toast.error(t('Could not delete student'), t(e.message));
    }
  };

  const handleUnassign = async () => {
    const ok = await confirm({ title: t('Remove from class?'), message: t('{name} will be unassigned from {cls}. Their grades are kept.', { name: student.fullName, cls: cls.name }), confirmText: t('Remove') });
    if (!ok) return;
    try {
      await removeFromClass(student.id);
      toast.success(t('Removed from class'), t('{name} is now unassigned.', { name: student.fullName }));
    } catch (e) {
      toast.error(t('Could not update student'), t(e.message));
    }
  };

  return (
    <>
      <PageHeader
        title={t('Student profile')}
        breadcrumbs={[{ label: t('Students'), to: '/students' }, { label: student.fullName }]}
        actions={
          <>
            <Button variant="danger-soft" icon={Trash2} onClick={handleDelete}>{t('Delete')}</Button>
            <Button variant="secondary" icon={Pencil} onClick={() => setEditOpen(true)}>{t('Edit')}</Button>
            <Button icon={Plus} onClick={() => setGradeOpen(true)}>{t('Add grade')}</Button>
          </>
        }
      />

      {/* Hero */}
      <div className="card mb-6 overflow-hidden">
        <div className="relative h-28 bg-gradient-to-r from-brand-600 via-brand-500 to-blue-500 sm:h-32">
          <div className="bg-grid absolute inset-0 opacity-30" style={{ filter: 'invert(1)' }} />
        </div>
        <div className="flex flex-col gap-5 px-6 pb-6 sm:flex-row sm:items-end">
          <Avatar name={student.fullName} src={student.photo} size="xl" ring className="-mt-12 shadow-lg" />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-2xl font-bold tracking-tight text-strong">{student.fullName}</h2>
              <Badge tone={status?.tone} dot>{t(status?.label)}</Badge>
            </div>
            <div className="mt-1.5 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted">
              <a href={`mailto:${student.email}`} className="flex items-center gap-1.5 hover:text-brand-600"><Mail className="h-4 w-4" />{student.email}</a>
              <a href={`tel:${student.phone}`} className="flex items-center gap-1.5 hover:text-brand-600"><Phone className="h-4 w-4" />{student.phone}</a>
              <span className="flex items-center gap-1.5"><Calendar className="h-4 w-4" />{t('Enrolled {date}', { date: formatDate(student.enrollmentDate) })}</span>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3 sm:w-auto">
            {[
              { label: t('Average'), value: avg !== null ? `${avg}%` : '—' },
              { label: t('Attendance'), value: att.rate !== null ? `${Math.round(att.rate)}%` : '—' },
              { label: t('Grades'), value: myGrades.length },
            ].map((s) => (
              <div key={s.label} className="rounded-xl bg-slate-50 px-4 py-2.5 text-center dark:bg-slate-800/60">
                <p className="text-lg font-bold text-strong">{s.value}</p>
                <p className="text-[11px] text-muted">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        {/* Left column */}
        <div className="space-y-6">
          <div className="card">
            <div className="card-header"><h3 className="card-title">{t('Personal information')}</h3></div>
            <div className="divide-y divide-slate-100 px-5 py-2 dark:divide-slate-800">
              <InfoRow icon={User} label={t('Full name')} value={student.fullName} />
              <InfoRow icon={Cake} label={t('Date of birth')} value={student.dateOfBirth && formatDate(student.dateOfBirth)} />
              <InfoRow icon={User} label={t('Parent / guardian')} value={student.guardian} />
              <InfoRow icon={MapPin} label={t('Address')} value={student.address} />
              {student.notes && <InfoRow icon={StickyNote} label={t('Notes')} value={student.notes} />}
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h3 className="card-title">{t('Class information')}</h3>
              {cls && <Button size="sm" variant="ghost" onClick={handleUnassign}>{t('Unassign')}</Button>}
            </div>
            {cls ? (
              <div className="p-5">
                <Link to={`/classes/${cls.id}`} className={cn('block rounded-xl border-l-4 p-4 transition hover:shadow-soft', color.bg, color.border)}>
                  <p className={cn('text-xs font-semibold uppercase tracking-wide', color.text)}>{cls.subject}</p>
                  <p className="mt-1 text-lg font-bold text-strong">{cls.name}</p>
                  <p className="mt-1 text-sm text-muted">{t('{n} students', { n: classSize[cls.id] ?? 0 })} · {cls.room}</p>
                </Link>
                <div className="mt-4 space-y-2">
                  {classLessons.length === 0 && <p className="text-sm text-muted">{t('No lessons scheduled.')}</p>}
                  {classLessons.map((l) => (
                    <div key={l.id} className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                      <Clock className="h-4 w-4 text-slate-400" />
                      <span className="w-24 font-medium text-strong">{t(DAYS[l.day])}</span>
                      {formatTime(l.start)}–{formatTime(l.end)} · {l.location}
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <EmptyState compact icon={BookOpen} title={t('Not in a class')} description={t('Edit the student to assign a class.')} action={<Button size="sm" variant="soft" onClick={() => setEditOpen(true)}>{t('Assign class')}</Button>} />
            )}
          </div>
        </div>

        {/* Right two columns */}
        <div className="space-y-6 xl:col-span-2">
          <div className="card">
            <div className="card-header"><h3 className="card-title">{t('Attendance statistics')}</h3></div>
            {att.total === 0 ? (
              <EmptyState compact icon={ClipboardCheck} title={t('No attendance recorded')} description={t('Attendance will appear once you mark this student’s class.')} />
            ) : (
              <div className="grid gap-6 p-5 md:grid-cols-[auto,1fr]">
                <div className="flex justify-center"><RateRing value={att.rate} /></div>
                <div>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {Object.entries(ATTENDANCE_STATUSES).map(([key, s]) => {
                      const Icon = s.icon;
                      return (
                        <div key={key} className="rounded-xl border border-slate-100 p-3 dark:border-slate-800">
                          <div className="flex items-center gap-1.5 text-xs font-medium text-muted"><Icon className="h-3.5 w-3.5" style={{ color: s.color }} />{t(s.label)}</div>
                          <p className="mt-1 text-xl font-bold text-strong">{att[key]}</p>
                        </div>
                      );
                    })}
                  </div>
                  <p className="mb-2 mt-4 text-xs font-semibold uppercase tracking-wide text-muted">{t('Last {n} lessons', { n: Math.min(14, att.history.length) })}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {att.history.slice(0, 14).reverse().map((h) => (
                      <span
                        key={h.date + h.classId}
                        title={`${formatDate(h.date)} · ${t(ATTENDANCE_STATUSES[h.status].label)}`}
                        className={cn('flex h-8 w-8 items-center justify-center rounded-lg text-[10px] font-bold ring-1 ring-inset', ATTENDANCE_STATUSES[h.status].chip)}
                      >
                        {t(ATTENDANCE_STATUSES[h.status].label)[0]}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="card">
            <div className="card-header">
              <div>
                <h3 className="card-title">{t('Grades & academic performance')}</h3>
                <p className="mt-0.5 text-xs text-muted">{t('Score per assessment over time')}</p>
              </div>
              {avg !== null && <Badge tone={gradeTone(avg)}>{t('Overall {g} · {avg}%', { g: letterGrade(avg), avg })}</Badge>}
            </div>
            {myGrades.length === 0 ? (
              <EmptyState compact icon={GraduationCap} title={t('No grades yet')} action={<Button size="sm" icon={Plus} onClick={() => setGradeOpen(true)}>{t('Add grade')}</Button>} />
            ) : (
              <>
                <div className="h-56 px-2 pt-5 sm:px-4">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={myGrades.map((g) => ({ ...g, pct: gradePercent(g) }))} margin={{ top: 8, right: 16, left: -18, bottom: 0 }}>
                      <CartesianGrid vertical={false} />
                      <XAxis dataKey="date" tickLine={false} axisLine={false} tickMargin={10} tickFormatter={(d) => formatDate(d, { month: 'short', day: 'numeric' })} />
                      <YAxis tickLine={false} axisLine={false} domain={[0, 100]} />
                      {avg !== null && <ReferenceLine y={avg} stroke="#94a3b8" strokeDasharray="4 4" label={{ value: `${t('average')} ${avg}`, position: 'insideTopRight', fontSize: 11, fill: '#64748b' }} />}
                      <Tooltip content={<ChartTooltip labelFormatter={(_, p) => p?.[0]?.payload?.title} formatter={(v) => `${v}%`} />} />
                      <Line type="monotone" dataKey="pct" name={t('Score')} stroke="#6366f1" strokeWidth={2} dot={{ r: 4, fill: '#6366f1', stroke: '#fff', strokeWidth: 2 }} activeDot={{ r: 6 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
                <div className="mt-4 overflow-x-auto">
                  <table className="table">
                    <thead><tr><th>{t('Assessment')}</th><th>{t('Type')}</th><th>{t('Date')}</th><th>{t('Score')}</th><th>{t('Comment')}</th></tr></thead>
                    <tbody>
                      {[...myGrades].reverse().map((g) => (
                        <tr key={g.id}>
                          <td className="font-medium text-strong">{g.title}</td>
                          <td className="text-muted">{t(g.type)}</td>
                          <td className="text-muted">{formatDate(g.date)}</td>
                          <td><Badge tone={gradeTone(gradePercent(g))}>{g.score}/{g.maxScore} · {letterGrade(gradePercent(g))}</Badge></td>
                          <td className="max-w-xs truncate text-muted">{g.comment || '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>

          <div className="card">
            <div className="card-header"><h3 className="card-title">{t('Recent activity')}</h3></div>
            <ol className="px-5 py-4">
              {timeline.map((item, i) => (
                <li key={i} className="relative flex gap-3 pb-4 last:pb-0">
                  {i < timeline.length - 1 && <span className="absolute left-[7px] top-5 h-full w-px bg-slate-200 dark:bg-slate-800" />}
                  <span
                    className="relative mt-1 h-[15px] w-[15px] shrink-0 rounded-full border-[3px] border-white shadow ring-1 ring-slate-200 dark:border-slate-900 dark:ring-slate-700"
                    style={{ background: item.kind === 'attendance' ? ATTENDANCE_STATUSES[item.status].color : item.kind === 'grade' ? '#6366f1' : '#94a3b8' }}
                  />
                  <div className="flex flex-1 flex-wrap items-baseline justify-between gap-x-3">
                    <p className="text-sm text-slate-700 dark:text-slate-300">{item.text}</p>
                    <p className="text-xs text-muted">{formatDate(item.date)}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>

      <StudentFormModal open={editOpen} student={student} onClose={() => setEditOpen(false)} />
      <GradeFormModal open={gradeOpen} onClose={() => setGradeOpen(false)} defaultStudentId={student.id} />
    </>
  );
}
