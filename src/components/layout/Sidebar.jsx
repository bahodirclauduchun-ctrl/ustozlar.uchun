import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Users, BookOpen, ClipboardCheck, GraduationCap, CalendarDays, Settings, LogOut, X, Sparkles,
} from 'lucide-react';
import Logo from '../common/Logo';
import Avatar from '../common/Avatar';
import { useAuth } from '../../context/AuthContext';
import { useConfirm } from '../../context/ConfirmContext';
import { useToast } from '../../context/ToastContext';
import { useData } from '../../context/DataContext';
import { cn } from '../../utils/helpers';
import { useT } from '../../i18n';

export const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/students', label: 'My Students', icon: Users },
  { to: '/classes', label: 'Classes', icon: BookOpen },
  { to: '/attendance', label: 'Attendance', icon: ClipboardCheck },
  { to: '/grades', label: 'Grades', icon: GraduationCap },
  { to: '/timetable', label: 'Timetable', icon: CalendarDays },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export default function Sidebar({ open, onClose }) {
  const { user, logout } = useAuth();
  const { students, classes } = useData();
  const confirm = useConfirm();
  const toast = useToast();
  const navigate = useNavigate();
  const t = useT();

  const counts = { '/students': students.length, '/classes': classes.length };

  const handleLogout = async () => {
    const ok = await confirm({ title: t('Log out?'), message: t('You will need to sign in again to access your dashboard.'), confirmText: t('Log out'), tone: 'primary' });
    if (!ok) return;
    await logout();
    toast.success(t('Signed out'), t('See you next time!'));
    navigate('/login');
  };

  return (
    <>
      <div
        className={cn('fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-sm transition-opacity lg:hidden', open ? 'opacity-100' : 'pointer-events-none opacity-0')}
        onClick={onClose}
      />
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-slate-200/70 bg-white transition-transform duration-300 dark:border-slate-800 dark:bg-slate-900 lg:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="flex h-16 items-center justify-between px-6">
          <Logo />
          <button className="icon-btn lg:hidden" onClick={onClose} aria-label={t('Close menu')}>
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-4 py-4">
          <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">{t('Menu')}</p>
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={onClose}
              className={({ isActive }) =>
                cn(
                  'group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all',
                  isActive
                    ? 'bg-gradient-to-r from-brand-50 to-blue-50/40 text-brand-700 dark:from-brand-500/15 dark:to-transparent dark:text-white'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-white'
                )
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && <span className="absolute -left-4 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-brand-600" />}
                  <Icon className={cn('h-[18px] w-[18px] transition', isActive ? 'text-brand-600 dark:text-brand-400' : 'text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300')} />
                  <span className="flex-1">{t(label)}</span>
                  {counts[to] !== undefined && (
                    <span className={cn('rounded-md px-1.5 py-0.5 text-[11px] font-semibold', isActive ? 'bg-white text-brand-700 shadow-sm dark:bg-brand-500/20 dark:text-brand-200' : 'bg-slate-100 text-slate-500 dark:bg-slate-800')}>
                      {counts[to]}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          ))}
          <button
            onClick={handleLogout}
            className="group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-rose-50 hover:text-rose-700 dark:text-slate-400 dark:hover:bg-rose-500/10 dark:hover:text-rose-300"
          >
            <LogOut className="h-[18px] w-[18px] text-slate-400 group-hover:text-rose-500" />
            {t('Logout')}
          </button>
        </nav>

        <div className="space-y-3 p-4">
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-brand-600 via-brand-600 to-blue-600 p-4 text-white">
            <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-white/10" />
            <div className="absolute -bottom-8 right-6 h-16 w-16 rounded-full bg-white/10" />
            <Sparkles className="h-5 w-5 text-white/90" />
            <p className="mt-2 text-sm font-semibold">{t('Tip of the day')}</p>
            <p className="mt-1 text-xs leading-relaxed text-white/75">{t('Take attendance from your phone — every page works on mobile.')}</p>
          </div>
          <NavLink to="/settings" onClick={onClose} className="flex items-center gap-3 rounded-xl p-2 transition hover:bg-slate-50 dark:hover:bg-slate-800/60">
            <Avatar name={user?.fullName} src={user?.avatar} size="sm" />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-strong">{user?.fullName}</p>
              <p className="truncate text-xs text-muted">{user?.email}</p>
            </div>
          </NavLink>
        </div>
      </aside>
    </>
  );
}
