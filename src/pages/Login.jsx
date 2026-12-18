import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Mail, Lock, ArrowRight, AlertCircle } from 'lucide-react';
import Button from '../components/common/Button';
import { Input } from '../components/common/FormField';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { rules } from '../utils/validators';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { useT } from '../i18n';

export default function Login() {
  const t = useT();
  useDocumentTitle(t('Sign in'));
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [error, setError] = useState('');
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    defaultValues: { email: '', password: '', remember: true },
  });

  const onSubmit = async (values) => {
    setError('');
    try {
      const user = await login(values);
      toast.success(t('Welcome back, {name}!', { name: user.fullName.split(' ')[0] }), t('You are now signed in.'));
      navigate(location.state?.from || '/dashboard', { replace: true });
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <div>
      <h1 className="text-3xl font-bold tracking-tight text-strong">{t('Welcome back')}</h1>
      <p className="mt-2 text-muted">{t('Sign in to manage your classes, students and schedule.')}</p>


      {error && (
        <div className="mt-6 flex items-center gap-2 rounded-xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700 ring-1 ring-inset ring-rose-200 dark:bg-rose-500/10 dark:text-rose-300 dark:ring-rose-500/20">
          <AlertCircle className="h-4 w-4 shrink-0" /> {t(error)}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-5" noValidate>
        <Input label={t('Email address')} type="email" icon={Mail} placeholder="you@school.edu" autoComplete="email" error={errors.email?.message} {...register('email', rules.email)} />
        <div>
          <Input label={t('Password')} type="password" icon={Lock} placeholder="••••••••" autoComplete="current-password" error={errors.password?.message} {...register('password', { required: 'Password is required' })} />
          <div className="mt-3 flex items-center justify-between">
            <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
              <input type="checkbox" className="h-4 w-4 rounded border-slate-300 text-brand-600 accent-brand-600" {...register('remember')} />
              {t('Remember me')}
            </label>
            <Link to="/forgot-password" className="text-sm font-semibold text-brand-600 hover:text-brand-700 dark:text-brand-400">
              {t('Forgot password?')}
            </Link>
          </div>
        </div>
        <Button type="submit" size="lg" className="w-full" loading={isSubmitting} iconRight={ArrowRight}>
          {isSubmitting ? t('Signing in…') : t('Sign in')}
        </Button>
      </form>

      <p className="mt-8 text-center text-sm text-muted">
        {t('New to ustoz.biz?')}{' '}
        <Link to="/register" className="font-semibold text-brand-600 hover:text-brand-700 dark:text-brand-400">
          {t('Create a teacher account')}
        </Link>
      </p>
    </div>
  );
}
