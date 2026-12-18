import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Save, CheckCheck, RotateCcw, CalendarDays, BookOpen, ClipboardCheck, History, Info, ChevronLeft, ChevronRight, Users } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import Button from '../components/common/Button';
import Avatar from '../components/common/Avatar';
import Tabs from '../components/common/Tabs';
import SearchInput from '../components/common/SearchInput';
import EmptyState from '../components/common/EmptyState';
import { PageLoader } from '../components/common/Loaders';
import { Select } from '../components/common/FormField';
import StatusPicker from '../components/attendance/StatusPicker';
import AttendanceStats from '../components/attendance/AttendanceStats';
import AttendanceHistory from '../components/attendance/AttendanceHistory';
import { useData } from '../context/DataContext';
import { useToast } from '../context/ToastContext';
import { useConfirm } from '../context/ConfirmContext';
import useLookups from '../hooks/useLookups';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { useT } from '../i18n';
import { ATTENDANCE_STATUSES } from '../utils/constants';
import { countEntries } from '../utils/stats';
import { toISODate, addDays, parseISODate, formatDate, cn, timeAgo } from '../utils/helpers';

export default function Attendance() {
  const t = useT();
  useDocumentTitle(t('Attendance'));
  const { classes, students, attendance, saveAttendance, deleteAttendance, loading } = useData();
  const { classById } = useLookups();
  const toast = useToast();
  const confirm = useConfirm();
  const navigate = useNavigate();
  const [params] = useSearchParams();

  const selectable = classes.filter((c) => c.status !== 'completed');
  const [classId, setClassId] = useState(() => params.get('class') || selectable[0]?.id || classes[0]?.id || '');
  const [date, setDate] = useState(toISODate());
  const [tab, setTab] = useState('take');
  const [entries, setEntries] = useState({});
  const [query, setQuery] = useState('');
  const [saving, setSaving] = useState(false);

  // Classes arrive from Supabase after mount: pick the first one once they do.
  useEffect(() => {
    if (!classes.some((c) => c.id === classId) && classes.length) setClassId((selectable[0] ?? classes[0]).id);
  }, [classes, classId, selectable]);

  const existing = useMemo(() => attendance.find((a) => a.classId === classId && a.date === date), [attendance, classId, date]);

  // Roster: active students in the class, plus anyone already marked in a saved record.
  const roster = useMemo(() => {
    const ids = new Set(Object.keys(existing?.entries ?? {}));
    return students
      .filter((s) => s.classId === classId && (s.status === 'active' || ids.has(s.id)))
      .sort((a, b) => a.fullName.localeCompare(b.fullName));
  }, [students, classId, existing]);

  // Load saved marks whenever the class/date changes.
  useEffect(() => {
    setEntries(existing ? { ...existing.entries } : {});
  }, [existing, classId, date]);

  const savedEntries = existing?.entries ?? {};
  const dirty = roster.some((s) => (entries[s.id] ?? null) !== (savedEntries[s.id] ?? null));
  const rosterEntries = Object.fromEntries(roster.filter((s) => entries[s.id]).map((s) => [s.id, entries[s.id]]));
  const counts = countEntries(rosterEntries);
  const unmarked = roster.length - counts.total;

  const visible = roster.filter((s) => !query || s.fullName.toLowerCase().includes(query.toLowerCase()));
  const setAll = (status, onlyUnmarked = false) =>
    setEntries((e) => {
      const next = { ...e };
      roster.forEach((s) => {
        if (!onlyUnmarked || !next[s.id]) next[s.id] = status;
      });
      return next;
    });

  const handleSave = async () => {
    if (!roster.length) return;
    if (unmarked > 0) {
      toast.error(t('Some students are unmarked'), t('Mark the remaining {n} students before saving.', { n: unmarked }));
      return;
    }
    setSaving(true);
    try {
      const wasExisting = !!existing;
      await saveAttendance(classId, date, rosterEntries);
      toast.success(
        t(wasExisting ? 'Attendance updated' : 'Attendance saved'),
        t('{cls} · {date} · {attended}/{total} attended', { cls: classById[classId]?.name ?? '', date: formatDate(date), attended: counts.present + counts.late, total: counts.total })
      );
    } catch (err) {
      toast.error(t('Couldn’t save attendance'), t(err.message));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (record) => {
    const ok = await confirm({
      title: t('Delete attendance record?'),
      message: t('{cls} on {date} will be removed permanently.', { cls: classById[record.classId]?.name ?? '', date: formatDate(record.date) }),
      confirmText: 'Delete record',
    });
    if (!ok) return;
    try {
      await deleteAttendance(record.id);
      toast.success(t('Record deleted'));
    } catch (err) {
      toast.error(t('Couldn’t delete record'), t(err.message));
    }
  };

  const shiftDate = (n) => setDate(toISODate(addDays(parseISODate(date), n)));
  const isFuture = date > toISODate();

  if (loading) return <PageLoader />;

  if (classes.length === 0) {
    return (
      <>
        <PageHeader title={t('Attendance')} description={t('Track who showed up, every lesson.')} />
        <div className="card">
          <EmptyState icon={BookOpen} title={t('Create a class first')} description={t('Attendance is taken per class.')} action={<Button onClick={() => navigate('/classes?new=1')}>{t('Create class')}</Button>} />
        </div>
      </>
    );
  }

  return (
    <>
      <PageHeader
        title={t('Attendance')}
        description={t('Mark attendance in seconds and review history over time.')}
        breadcrumbs={[{ label: t('Dashboard'), to: '/dashboard' }, { label: t('Attendance') }]}
        actions={
          <Tabs
            value={tab}
            onChange={setTab}
            tabs={[
              { value: 'take', label: t('Take attendance'), icon: ClipboardCheck },
              { value: 'history', label: t('History'), icon: History, count: attendance.filter((a) => a.classId === classId).length },
            ]}
          />
        }
      />

      <div className="card mb-6 grid gap-4 p-4 sm:grid-cols-2 lg:grid-cols-[1fr,auto]">
        <Select
          label={t('Class')}
          icon={BookOpen}
          value={classId}
          onChange={(e) => setClassId(e.target.value)}
          options={classes.map((c) => ({ value: c.id, label: `${c.name} · ${c.subject}` }))}
        />
        {tab === 'take' && (
          <div>
            <label className="label">{t('Date')}</label>
            <div className="flex items-center gap-2">
              <button className="icon-btn border border-slate-200 dark:border-slate-700" onClick={() => shiftDate(-1)} aria-label={t('Previous day')}><ChevronLeft className="h-4 w-4" /></button>
              <div className="relative flex-1">
                <CalendarDays className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input type="date" value={date} max={toISODate()} onChange={(e) => e.target.value && setDate(e.target.value)} className="input pl-10" />
              </div>
              <button className="icon-btn border border-slate-200 disabled:opacity-40 dark:border-slate-700" disabled={date >= toISODate()} onClick={() => shiftDate(1)} aria-label={t('Next day')}><ChevronRight className="h-4 w-4" /></button>
              {date !== toISODate() && <Button variant="soft" size="sm" onClick={() => setDate(toISODate())}>{t('Today')}</Button>}
            </div>
          </div>
        )}
      </div>

      {tab === 'history' ? (
        <AttendanceHistory
          records={attendance.filter((a) => a.classId === classId)}
          roster={students.filter((s) => s.classId === classId)}
          classById={classById}
          onEdit={(r) => {
            setDate(r.date);
            setTab('take');
          }}
          onDelete={handleDelete}
        />
      ) : (
        <div className="space-y-6">
          <AttendanceStats counts={counts} total={roster.length} />

          {existing && (
            <div className="flex items-center gap-3 rounded-xl bg-blue-50 px-4 py-3 text-sm text-blue-800 ring-1 ring-inset ring-blue-200 dark:bg-blue-500/10 dark:text-blue-200 dark:ring-blue-500/20">
              <Info className="h-4 w-4 shrink-0" />
              <span>
                {t('You’re editing attendance saved {time}. Changes replace the saved record.', { time: timeAgo(existing.updatedAt) })}
              </span>
            </div>
          )}
          {isFuture && (
            <div className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800 ring-1 ring-inset ring-amber-200">{t('This date is in the future.')}</div>
          )}

          <div className="card overflow-hidden">
            <div className="flex flex-col gap-3 border-b border-slate-100 p-4 dark:border-slate-800 md:flex-row md:items-center">
              <div className="flex-1">
                <h3 className="card-title">{classById[classId]?.name}</h3>
                <p className="text-xs text-muted">
                  {formatDate(date, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })} · {t('{n} students', { n: roster.length })}
                  {unmarked > 0 && roster.length > 0 && <span className="ml-1 font-semibold text-amber-600">· {t('{n} unmarked', { n: unmarked })}</span>}
                </p>
              </div>
              <SearchInput value={query} onChange={setQuery} placeholder={t('Find student…')} className="md:w-56" />
              <div className="flex gap-2">
                <Button variant="soft" size="sm" icon={CheckCheck} onClick={() => setAll('present', unmarked > 0 && unmarked < roster.length)} disabled={!roster.length}>
                  {unmarked > 0 && unmarked < roster.length ? t('Rest present') : t('All present')}
                </Button>
                <Button variant="ghost" size="sm" icon={RotateCcw} onClick={() => setEntries(existing ? { ...existing.entries } : {})} disabled={!dirty}>
                  {t('Reset')}
                </Button>
              </div>
            </div>

            {roster.length === 0 ? (
              <EmptyState
                icon={Users}
                title={t('No active students in this class')}
                description={t('Add students to this class to take attendance.')}
                action={<Button onClick={() => navigate(`/classes/${classId}`)}>{t('Manage class')}</Button>}
              />
            ) : (
              <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                {visible.map((s, i) => {
                  const status = entries[s.id];
                  return (
                    <li key={s.id} className={cn('flex flex-col gap-3 px-4 py-3 transition-colors sm:flex-row sm:items-center sm:px-5', status && 'bg-slate-50/40 dark:bg-slate-800/10')}>
                      <div className="flex min-w-0 flex-1 items-center gap-3">
                        <span className="w-5 text-right text-xs tabular-nums text-slate-400">{i + 1}</span>
                        <Avatar name={s.fullName} src={s.photo} />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-strong">{s.fullName}</p>
                          <p className="text-xs text-muted">
                            {status ? (
                              <span className="font-medium" style={{ color: ATTENDANCE_STATUSES[status].color }}>{t(ATTENDANCE_STATUSES[status].label)}</span>
                            ) : (
                              t('Not marked')
                            )}
                          </p>
                        </div>
                      </div>
                      <StatusPicker value={status} onChange={(v) => setEntries((e) => ({ ...e, [s.id]: v }))} />
                    </li>
                  );
                })}
                {visible.length === 0 && <li className="px-5 py-8 text-center text-sm text-muted">{t('No students match “{query}”.', { query })}</li>}
              </ul>
            )}

            {roster.length > 0 && (
              <div className="sticky bottom-0 flex flex-col gap-3 border-t border-slate-100 bg-white/90 px-4 py-3 backdrop-blur dark:border-slate-800 dark:bg-slate-900/90 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                <p className="text-sm text-muted">
                  {dirty ? <span className="font-medium text-amber-600">{t('You have unsaved changes')}</span> : existing ? t('All changes saved') : t('Not saved yet')}
                </p>
                <Button icon={Save} loading={saving} onClick={handleSave} disabled={!dirty && !!existing}>
                  {existing ? t('Update attendance') : t('Save attendance')}
                </Button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
