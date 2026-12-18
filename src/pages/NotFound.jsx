import { useNavigate } from 'react-router-dom';
import { Home } from 'lucide-react';
import Button from '../components/common/Button';
import Logo from '../components/common/Logo';
import { useT } from '../i18n';

export default function NotFound() {
  const navigate = useNavigate();
  const t = useT();
  return (
    <div className="bg-grid relative flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <Logo className="absolute left-6 top-6" />
      <p className="bg-gradient-to-br from-brand-500 to-blue-600 bg-clip-text text-8xl font-extrabold tracking-tighter text-transparent">404</p>
      <h1 className="mt-4 text-2xl font-bold text-strong">{t('This page skipped class')}</h1>
      <p className="mt-2 max-w-sm text-muted">{t('The page you’re looking for doesn’t exist or has been moved.')}</p>
      <Button icon={Home} className="mt-8" onClick={() => navigate('/dashboard')}>{t('Back to dashboard')}</Button>
    </div>
  );
}
