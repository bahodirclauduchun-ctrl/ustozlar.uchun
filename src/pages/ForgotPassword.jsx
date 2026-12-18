import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, ArrowLeft, KeyRound, MailCheck, AlertCircle } from 'lucide-react';
import Button from '../components/common/Button';
import { Input } from '../components/common/FormField';
import { useAuth } from '../context/AuthContext';
import { rules } from '../utils/validators';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { useT } from '../i18n';

export default function ForgotPassword() {
  const t = useT();
  useDocumentTitle(t('Reset password'));
  const { requestPasswordReset } = useAuth();
  const navigate = useNavigate();
  const [sentTo, setSentTo] = useState('');
  const [error, setError] = useState('');
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ defaultValues: { email: '' } });

  const onSubmit = async ({ email }) => {
    setError('');
    try {
      await requestPasswordReset(email);
      setSentTo(email);
    } catch (e) {
      setError(e.message);
    }
  };

  if (sentTo) {
    return (
      <div className="text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10">
          <MailCheck className="h-8 w-8" />
        </div>
        <h1 className="mt-6 text-3xl font-bold tracking-tight text-strong">{t('Check your inbox')}</h1>
        <p className="mt-3 text-muted">
          {t('We sent a password reset link to {email}. Open it on this device to choose a new password.', { email: sentTo })}
        </p>
        <p className="mt-2 text-xs text-muted">{t('Didn’t get it? Check your spam folder.')}</p>
        <div className="mt-8 flex flex-col gap-3">
          <Button size="lg" className="w-full" icon={ArrowLeft} onClick={() => navigate('/login')}>{t('Back to sign in')}</Button>
          <Button variant="ghost" onClick={() => setSentTo('')}>{t('Use a different email')}</Button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-300">
        <KeyRound className="h-6 w-6" />
      </div>
      <h1 className="mt-6 text-3xl font-bold tracking-tight text-strong">{t('Forgot your password?')}</h1>
      <p className="mt-2 text-muted">{t('No worries. Enter the email you signed up with and we’ll send you reset instructions.')}</p>

      {error && (
        <div className="mt-5 flex items-center gap-2 rounded-xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700 ring-1 ring-inset ring-rose-200 dark:bg-rose-500/10 dark:text-rose-300 dark:ring-rose-500/20">
          <AlertCircle className="h-4 w-4 shrink-0" /> {t(error)}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="mt-7 space-y-5" noValidate>
        <Input label={t('Email address')} type="email" icon={Mail} placeholder="you@school.edu" error={errors.email?.message} {...register('email', rules.email)} />
        <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>
          {isSubmitting ? t('Sending link…') : t('Send reset link')}
        </Button>
      </form>

      <Link to="/login" className="mt-8 flex items-center justify-center gap-2 text-sm font-semibold text-muted transition hover:text-strong">
        <ArrowLeft className="h-4 w-4" /> {t('Back to sign in')}
      </Link>
    </div>
  );
}
