import { useNavigate } from 'react-router-dom';
import { UserPlus, ClipboardCheck, GraduationCap, CalendarPlus, FolderPlus } from 'lucide-react';
import { useT } from '../../i18n';

const ACTIONS = [
  { label: 'Add student', desc: 'Enroll someone new', icon: UserPlus, to: '/students?new=1', cls: 'from-brand-500 to-violet-500' },
  { label: 'Take attendance', desc: 'Mark today’s class', icon: ClipboardCheck, to: '/attendance', cls: 'from-emerald-500 to-teal-500' },
  { label: 'Add grade', desc: 'Record a result', icon: GraduationCap, to: '/grades?new=1', cls: 'from-amber-500 to-orange-500' },
  { label: 'Schedule lesson', desc: 'Update timetable', icon: CalendarPlus, to: '/timetable?new=1', cls: 'from-sky-500 to-blue-600' },
  { label: 'New class', desc: 'Create a class', icon: FolderPlus, to: '/classes?new=1', cls: 'from-rose-500 to-pink-500' },
];

export default function QuickActions() {
  const navigate = useNavigate();
  const t = useT();
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
      {ACTIONS.map(({ label, desc, icon: Icon, to, cls }) => (
        <button
          key={label}
          onClick={() => navigate(to)}
          className="card card-hover group flex items-center gap-3 p-3.5 text-left last:col-span-2 sm:last:col-span-1"
        >
          <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-md transition-transform group-hover:scale-110 ${cls}`}>
            <Icon className="h-[18px] w-[18px]" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-strong">{t(label)}</p>
            <p className="truncate text-xs text-muted">{t(desc)}</p>
          </div>
        </button>
      ))}
    </div>
  );
}
