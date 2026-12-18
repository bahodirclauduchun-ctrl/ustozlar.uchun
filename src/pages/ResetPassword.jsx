import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { Lock, KeyRound, AlertCircle, ShieldCheck } from 'lucide-react';
import Button from '../components/common/Button';
import { Input } from '../components/common/FormField';
import { PageLoader } from '../components/common/Loaders';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { authService } from '../services/authService';
import { rules } from '../utils/validators';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { useT } from '../i18n';

/** Opened from the password-reset email. Supabase signs the user in via the link. */
export default function ResetPassword() {
  const t = useT();
  useDocumentTitle(t('Set a new password'));
  const { setNewPassword } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [hasSession, setHasSession] = useState(null);
  const [error, setError] = useState('');
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ defaultValues: { password: '', confirm: '' } });

  useEffect(() => {
    // Give supabase-js a moment to read the token from the link.
    const timer = setTimeout(async () => setHasSession(await authService.hasSession()), 400);
    return () => clearTimeout(timer);
  }, []);

  const onSubmit = async ({ password }) => {
    setError('');
    try {
      await setNewPassword(password);
      toast.success(t('Password updated'), t('You are now signed in.'));
      navigate('/dashboard', { replace: true });
    } catch (e) {
      setError(e.message);
    }
  };

  if (hasSession === null) return <PageLoader />;

  if (!hasSession) {
    return (
      <div className="text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 dark:bg-rose-500/10">
          <AlertCircle className="h-8 w-8" />
        </div>
        <h1 className="mt-6 text-2xl font-bold tracking-tight text-strong">{t('This link is invalid or has expired')}</h1>
        <p className="mt-3 text-muted">{t('Request a new password reset link and try again.')}</p>
        <Button className="mt-8 w-full" size="lg" onClick={() => navigate('/forgot-password')}>{t('Request a new link')}</Button>
      </div>
    );
  }

  return (
    <div>
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-300">
        <KeyRound className="h-6 w-6" />
      </div>
      <h1 className="mt-6 text-3xl font-bold tracking-tight text-strong">{t('Set a new password')}</h1>
      <p className="mt-2 text-muted">{t('Choose a strong password you haven’t used before.')}</p>

      {error && (
        <div className="mt-5 flex items-center gap-2 rounded-xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700 ring-1 ring-inset ring-rose-200 dark:bg-rose-500/10 dark:text-rose-300 dark:ring-rose-500/20">
          <AlertCircle className="h-4 w-4 shrink-0" /> {t(error)}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="mt-7 space-y-5" noValidate>
        <Input label={t('New password')} type="password" icon={Lock} autoComplete="new-password" error={errors.password?.message} {...register('password', rules.password)} />
        <Input
          label={t('Confirm new password')}
          type="password"
          icon={Lock}
          autoComplete="new-password"
          error={errors.confirm?.message}
          {...register('confirm', { required: 'Please confirm your password', validate: (v, vals) => v === vals.password || 'Passwords do not match' })}
        />
        <Button type="submit" size="lg" className="w-full" icon={ShieldCheck} loading={isSubmitting}>{t('Update password')}</Button>
      </form>

      <Link to="/login" className="mt-8 block text-center text-sm font-semibold text-muted transition hover:text-strong">
        {t('Back to sign in')}
      </Link>
    </div>
  );
}
