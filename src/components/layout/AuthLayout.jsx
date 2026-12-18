import { Suspense } from 'react';
import { Outlet } from 'react-router-dom';
import { CheckCircle2, Star } from 'lucide-react';
import Logo, { LogoMark } from '../common/Logo';
import { PageLoader } from '../common/Loaders';
import LanguageSwitcher from '../common/LanguageSwitcher';
import { useT } from '../../i18n';

const FEATURES = [
  'Attendance in seconds, from any device',
  'Gradebook with performance insights',
  'Weekly timetable that stays in sync',
];

export default function AuthLayout() {
  const t = useT();
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative flex flex-col bg-white px-6 py-8 dark:bg-slate-950 sm:px-12">
        <div className="flex items-center justify-between">
          <Logo />
          <LanguageSwitcher />
        </div>
        <div className="flex flex-1 items-center justify-center py-10">
          <div className="w-full max-w-md">
            <Suspense fallback={<PageLoader />}>
              <Outlet />
            </Suspense>
          </div>
        </div>
        <p className="text-center text-xs text-muted lg:text-left">© {new Date().getFullYear()} ustoz.biz. {t('Built for teachers.')}</p>
      </div>

      <div className="relative hidden overflow-hidden bg-gradient-to-br from-brand-700 via-brand-600 to-blue-600 lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div className="bg-grid absolute inset-0 opacity-40 [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]" style={{ filter: 'invert(1)' }} />
        <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -bottom-40 -left-20 h-96 w-96 rounded-full bg-blue-400/30 blur-3xl" />

        <div className="relative">
          <div className="mb-8 inline-flex rounded-[28px] bg-white/90 p-3 shadow-2xl ring-1 ring-white/30 backdrop-blur">
            <LogoMark size={96} className="drop-shadow-[0_10px_24px_rgba(15,23,42,0.35)]" />
          </div>
          <br />
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white/90 ring-1 ring-white/20 backdrop-blur">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" /> {t('Built for modern teachers')}
          </span>
          <h2 className="mt-6 max-w-md text-4xl font-bold leading-tight tracking-tight text-white">
            {t('Spend less time on admin, more time teaching.')}
          </h2>
          <ul className="mt-8 space-y-3">
            {FEATURES.map((f) => (
              <li key={f} className="flex items-center gap-3 text-white/85">
                <CheckCircle2 className="h-5 w-5 text-emerald-300" />
                {t(f)}
              </li>
            ))}
          </ul>
        </div>

        {/* Product preview card */}
        <div className="relative mt-10 rounded-2xl border border-white/15 bg-white/10 p-5 shadow-2xl backdrop-blur-xl">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-white">{t('Today')} · Algebra I</p>
            <span className="rounded-full bg-emerald-400/20 px-2.5 py-0.5 text-xs font-medium text-emerald-200">94% {t('present')}</span>
          </div>
          <div className="mt-4 grid grid-cols-4 gap-2">
            {[['Present', 17, 'bg-emerald-400'], ['Late', 1, 'bg-amber-400'], ['Absent', 1, 'bg-rose-400'], ['Excused', 0, 'bg-blue-400']].map(([l, n, c]) => (
              <div key={l} className="rounded-xl bg-white/10 p-3">
                <span className={`block h-1.5 w-6 rounded-full ${c}`} />
                <p className="mt-2 text-xl font-bold text-white">{n}</p>
                <p className="text-[11px] text-white/60">{t(l)}</p>
              </div>
            ))}
          </div>
          <div className="mt-5 flex items-center gap-3 border-t border-white/10 pt-4">
            <div className="flex">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="h-4 w-4 fill-amber-300 text-amber-300" />
              ))}
            </div>
            <p className="text-sm text-white/80">{t('“It replaced three spreadsheets and a notebook.”')}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
