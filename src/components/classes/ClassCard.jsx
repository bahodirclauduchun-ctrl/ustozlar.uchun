import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, Clock, MapPin, MoreVertical, Pencil, Trash2, UserPlus, Eye } from 'lucide-react';
import Badge from '../common/Badge';
import { AvatarGroup } from '../common/Avatar';
import { CLASS_STATUSES, colorByKey } from '../../utils/constants';
import { cn } from '../../utils/helpers';
import { useT } from '../../i18n';

export default function ClassCard({ cls, roster, attendanceRate, average, onEdit, onDelete, onManage }) {
  const color = colorByKey(cls.color);
  const [menu, setMenu] = useState(false);
  const t = useT();
  const ref = useRef(null);

  useEffect(() => {
    if (!menu) return;
    const close = (e) => !ref.current?.contains(e.target) && setMenu(false);
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [menu]);

  const status = CLASS_STATUSES[cls.status];
  const menuItems = [
    { label: t('View details'), icon: Eye, to: `/classes/${cls.id}` },
    { label: t('Manage students'), icon: UserPlus, onClick: onManage },
    { label: t('Edit class'), icon: Pencil, onClick: onEdit },
    { label: t('Delete class'), icon: Trash2, onClick: onDelete, danger: true },
  ];

  return (
    <div className="card card-hover group relative flex flex-col">
      <div className={cn('relative h-24 overflow-hidden rounded-t-2xl bg-gradient-to-br p-5', color.grad)}>
        <div className="absolute -right-6 -top-10 h-32 w-32 rounded-full bg-white/15" />
        <div className="absolute -bottom-12 right-16 h-24 w-24 rounded-full bg-white/10" />
        <div className="relative flex items-start justify-between">
          <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-xs font-semibold text-white backdrop-blur">{cls.subject}</span>
          <div ref={ref} className="relative">
            <button onClick={() => setMenu((m) => !m)} className="rounded-lg p-1.5 text-white/90 transition hover:bg-white/20" aria-label={t('Class options')}>
              <MoreVertical className="h-4 w-4" />
            </button>
            {menu && (
              <div className="absolute right-0 top-9 z-20 w-48 animate-scale-in rounded-xl border border-slate-200 bg-white p-1.5 shadow-lift dark:border-slate-700 dark:bg-slate-900">
                {menuItems.map(({ label, icon: Icon, onClick, to, danger }) => {
                  const cls_ = cn('flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition', danger ? 'text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10' : 'text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800');
                  return to ? (
                    <Link key={label} to={to} className={cls_}><Icon className="h-4 w-4" />{label}</Link>
                  ) : (
                    <button key={label} className={cls_} onClick={() => { setMenu(false); onClick(); }}><Icon className="h-4 w-4" />{label}</button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-2">
          <Link to={`/classes/${cls.id}`} className="text-lg font-bold leading-tight text-strong transition hover:text-brand-600 dark:hover:text-brand-400">
            {cls.name}
          </Link>
          <Badge tone={status?.tone} dot>{t(status?.label)}</Badge>
        </div>
        <p className="mt-1.5 line-clamp-2 min-h-[40px] text-sm text-muted">{cls.description || t('No description.')}</p>

        <div className="mt-4 space-y-2 text-sm text-slate-600 dark:text-slate-400">
          <p className="flex items-center gap-2"><Clock className="h-4 w-4 text-slate-400" />{cls.schedule || t('No schedule set')}</p>
          <p className="flex items-center gap-2"><MapPin className="h-4 w-4 text-slate-400" />{cls.room || t('No room set')}</p>
        </div>

        <div className="mt-4 grid grid-cols-3 divide-x divide-slate-100 rounded-xl bg-slate-50 py-2.5 text-center dark:divide-slate-800 dark:bg-slate-800/50">
          <div>
            <p className="text-base font-bold text-strong">{roster.length}</p>
            <p className="text-[11px] text-muted">{t('Students')}</p>
          </div>
          <div>
            <p className="text-base font-bold text-strong">{attendanceRate !== null ? `${Math.round(attendanceRate)}%` : '—'}</p>
            <p className="text-[11px] text-muted">{t('Attendance')}</p>
          </div>
          <div>
            <p className="text-base font-bold text-strong">{average !== null ? `${Math.round(average)}%` : '—'}</p>
            <p className="text-[11px] text-muted">{t('Avg. grade')}</p>
          </div>
        </div>

        <div className="mt-auto flex items-center justify-between pt-4">
          {roster.length ? (
            <AvatarGroup names={roster.map((s) => s.fullName)} />
          ) : (
            <span className="flex items-center gap-1.5 text-xs text-muted"><Users className="h-3.5 w-3.5" /> {t('No students yet')}</span>
          )}
          <button onClick={onManage} className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-brand-600 transition hover:bg-brand-50 dark:text-brand-400 dark:hover:bg-brand-500/10">
            <UserPlus className="h-3.5 w-3.5" /> {t('Add students')}
          </button>
        </div>
      </div>
    </div>
  );
}
