import { Suspense, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { CloudOff, RefreshCw } from 'lucide-react';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import { PageLoader } from '../common/Loaders';
import EmptyState from '../common/EmptyState';
import Button from '../common/Button';
import { useData } from '../../context/DataContext';
import { useT } from '../../i18n';

export default function AppLayout() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const { status, error, reload } = useData();
  const t = useT();

  return (
    <div className="min-h-screen">
      <Sidebar open={open} onClose={() => setOpen(false)} />
      <div className="lg:pl-72">
        <Topbar onMenu={() => setOpen(true)} />
        <main className="mx-auto w-full max-w-[1400px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          {status === 'error' ? (
            <div className="card">
              <EmptyState
                icon={CloudOff}
                title={t('Couldn’t load your data')}
                description={t(error)}
                action={<Button variant="secondary" icon={RefreshCw} onClick={reload}>{t('Try again')}</Button>}
              />
            </div>
          ) : (
            <Suspense fallback={<PageLoader />}>
              <div key={pathname} className="animate-rise">
                <Outlet />
              </div>
            </Suspense>
          )}
        </main>
      </div>
    </div>
  );
}
