import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, Search, Moon, Sun, Bell, Settings, LogOut, User, BookOpen } from 'lucide-react';
import Avatar from '../common/Avatar';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { timeAgo, cn } from '../../utils/helpers';
import { ActivityIcon, activityText } from '../dashboard/RecentActivities';
import LanguageSwitcher from '../common/LanguageSwitcher';
import { useT } from '../../i18n';

function useClickOutside(ref, onOutside) {
  useEffect(() => {
    const handler = (e) => ref.current && !ref.current.contains(e.target) && onOutside();
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [ref, onOutside]);
}

function GlobalSearch() {
  const { students, classes } = useData();
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const navigate = useNavigate();
  const t = useT();
  useClickOutside(ref, () => setOpen(false));

  const results = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return { students: [], classes: [] };
    return {
      students: students.filter((s) => s.fullName.toLowerCase().includes(term) || s.email.toLowerCase().includes(term)).slice(0, 5),
      classes: classes.filter((c) => c.name.toLowerCase().includes(term) || c.subject.toLowerCase().includes(term)).slice(0, 3),
    };
  }, [q, students, classes]);

  const go = (path) => {
    navigate(path);
    setQ('');
    setOpen(false);
  };

  const empty = q && !results.students.length && !results.classes.length;

  return (
    <div ref={ref} className="relative w-full max-w-md">
      <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
      <input
        value={q}
        onChange={(e) => {
          setQ(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && q.trim()) go(`/students?q=${encodeURIComponent(q.trim())}`);
          if (e.key === 'Escape') setOpen(false);
        }}
        placeholder={t('Search students, classes…')}
        className="h-10 w-full rounded-xl border border-transparent bg-slate-100/80 pl-10 pr-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-brand-500 focus:bg-white focus:ring-4 focus:ring-brand-500/10 dark:bg-slate-800/70 dark:text-white dark:focus:bg-slate-900"
      />
      {open && q && (
        <div className="absolute left-0 right-0 top-12 z-50 animate-scale-in overflow-hidden rounded-2xl border border-slate-200 bg-white p-2 shadow-lift dark:border-slate-700 dark:bg-slate-900">
          {empty && <p className="px-3 py-6 text-center text-sm text-muted">{t('No results for “{q}”', { q })}</p>}
          {results.students.length > 0 && <p className="px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">{t('Students')}</p>}
          {results.students.map((s) => (
            <button key={s.id} onClick={() => go(`/students/${s.id}`)} className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left transition hover:bg-slate-50 dark:hover:bg-slate-800">
              <Avatar name={s.fullName} src={s.photo} size="xs" />
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-strong">{s.fullName}</p>
                <p className="truncate text-xs text-muted">{s.email}</p>
              </div>
            </button>
          ))}
          {results.classes.length > 0 && <p className="px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">{t('Classes')}</p>}
          {results.classes.map((c) => (
            <button key={c.id} onClick={() => go(`/classes/${c.id}`)} className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left transition hover:bg-slate-50 dark:hover:bg-slate-800">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-50 text-brand-600 dark:bg-brand-500/10">
                <BookOpen className="h-3.5 w-3.5" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-strong">{c.name}</p>
                <p className="truncate text-xs text-muted">{c.subject}</p>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function Notifications() {
  const { activities } = useData();
  const [open, setOpen] = useState(false);
  const [seenAt, setSeenAt] = useState(() => Number(localStorage.getItem('tms_notif_seen') || 0));
  const ref = useRef(null);
  const t = useT();
  useClickOutside(ref, () => setOpen(false));
  const unread = activities.filter((a) => new Date(a.at).getTime() > seenAt).length;

  const toggle = () => {
    setOpen((o) => !o);
    if (!open) {
      const now = Date.now();
      localStorage.setItem('tms_notif_seen', String(now));
      setTimeout(() => setSeenAt(now), 1200);
    }
  };

  return (
    <div ref={ref} className="relative">
      <button onClick={toggle} className="icon-btn relative" aria-label={t('Notifications')}>
        <Bell className="h-5 w-5" />
        {unread > 0 && (
          <span className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white ring-2 ring-white dark:ring-slate-900">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>
      {open && (
        <div className="absolute right-0 top-12 z-50 w-[calc(100vw-2rem)] max-w-sm animate-scale-in overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lift dark:border-slate-700 dark:bg-slate-900">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 dark:border-slate-800">
            <p className="text-sm font-semibold text-strong">{t('Notifications')}</p>
            <Link to="/dashboard" onClick={() => setOpen(false)} className="text-xs font-medium text-brand-600 hover:underline dark:text-brand-400">
              {t('View dashboard')}
            </Link>
          </div>
          <div className="max-h-96 overflow-y-auto p-2">
            {activities.length === 0 && <p className="py-8 text-center text-sm text-muted">{t('You’re all caught up.')}</p>}
            {activities.slice(0, 8).map((a) => (
              <div key={a.id} className="flex gap-3 rounded-lg px-2 py-2.5 transition hover:bg-slate-50 dark:hover:bg-slate-800/60">
                <ActivityIcon type={a.type} />
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-slate-700 dark:text-slate-300">{activityText(t, a)}</p>
                  <p className="mt-0.5 text-xs text-muted">{timeAgo(a.at)}</p>
                </div>
                {new Date(a.at).getTime() > seenAt && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-brand-500" />}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function UserMenu() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const navigate = useNavigate();
  const t = useT();
  useClickOutside(ref, () => setOpen(false));

  const items = [
    { label: t('My profile'), icon: User, onClick: () => navigate('/settings') },
    { label: t('Settings'), icon: Settings, onClick: () => navigate('/settings?tab=preferences') },
    { label: t('Log out'), icon: LogOut, danger: true, onClick: async () => { await logout(); navigate('/login'); } },
  ];

  return (
    <div ref={ref} className="relative">
      <button onClick={() => setOpen((o) => !o)} className="flex items-center gap-2.5 rounded-xl p-1 pr-2 transition hover:bg-slate-100 dark:hover:bg-slate-800">
        <Avatar name={user?.fullName} src={user?.avatar} size="sm" />
        <div className="hidden text-left md:block">
          <p className="max-w-[140px] truncate text-sm font-semibold leading-tight text-strong">{user?.fullName}</p>
          <p className="text-xs text-muted">{t('Teacher')}</p>
        </div>
      </button>
      {open && (
        <div className="absolute right-0 top-12 z-50 w-56 animate-scale-in rounded-2xl border border-slate-200 bg-white p-1.5 shadow-lift dark:border-slate-700 dark:bg-slate-900">
          <div className="border-b border-slate-100 px-3 py-2.5 dark:border-slate-800">
            <p className="truncate text-sm font-semibold text-strong">{user?.fullName}</p>
            <p className="truncate text-xs text-muted">{user?.email}</p>
          </div>
          <div className="pt-1.5">
            {items.map(({ label, icon: Icon, onClick, danger }) => (
              <button
                key={label}
                onClick={() => {
                  setOpen(false);
                  onClick();
                }}
                className={cn(
                  'flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition',
                  danger ? 'text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10' : 'text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800'
                )}
              >
                <Icon className="h-4 w-4" />
                {label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function Topbar({ onMenu }) {
  const { theme, toggleTheme } = useTheme();
  const t = useT();
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-slate-200/70 bg-white/80 px-4 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-950/80 sm:px-6 lg:px-8">
      <button className="icon-btn lg:hidden" onClick={onMenu} aria-label={t('Open menu')}>
        <Menu className="h-5 w-5" />
      </button>
      <div className="hidden flex-1 sm:block">
        <GlobalSearch />
      </div>
      <div className="ml-auto flex items-center gap-1 sm:gap-2">
        <LanguageSwitcher />
        <button onClick={toggleTheme} className="icon-btn" aria-label="Toggle theme" title={theme === 'dark' ? t('Light mode') : t('Dark mode')}>
          {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </button>
        <Notifications />
        <div className="mx-1 hidden h-6 w-px bg-slate-200 dark:bg-slate-800 sm:block" />
        <UserMenu />
      </div>
    </header>
  );
}
