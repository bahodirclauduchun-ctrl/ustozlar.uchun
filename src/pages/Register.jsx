import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, User, Phone, ArrowRight, AlertCircle } from 'lucide-react';
import Button from '../components/common/Button';
import { Input } from '../components/common/FormField';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { rules, passwordStrength } from '../utils/validators';
import { cn } from '../utils/helpers';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { useT } from '../i18n';

const STRENGTH_COLORS = ['bg-rose-500', 'bg-rose-500', 'bg-amber-500', 'bg-blue-500', 'bg-emerald-500'];

export default function Register() {
  const t = useT();
  useDocumentTitle(t('Create account'));
  const { register: signUp } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm({
    defaultValues: { fullName: '', email: '', phone: '', password: '', confirmPassword: '', terms: false },
  });

  const pw = watch('password');
  const strength = passwordStrength(pw);

  const onSubmit = async ({ confirmPassword, terms, ...values }) => {
    setError('');
    try {
      const user = await signUp(values);
      toast.success(t('Account created'), t('Welcome to ustoz.biz, {name}!', { name: user.fullName.split(' ')[0] }));
      navigate('/dashboard', { replace: true });
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <div>
      <h1 className="text-3xl font-bold tracking-tight text-strong">{t('Create your account')}</h1>
      <p className="mt-2 text-muted">{t('Set up your teacher workspace in under a minute.')}</p>

      {error && (
        <div className="mt-5 flex items-center gap-2 rounded-xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700 ring-1 ring-inset ring-rose-200 dark:bg-rose-500/10 dark:text-rose-300 dark:ring-rose-500/20">
          <AlertCircle className="h-4 w-4 shrink-0" /> {t(error)}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="mt-7 space-y-4" noValidate>
        <Input label={t('Full name')} icon={User} placeholder="Jane Cooper" autoComplete="name" error={errors.fullName?.message} {...register('fullName', rules.fullName)} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label={t('Email address')} type="email" icon={Mail} placeholder="you@school.edu" autoComplete="email" error={errors.email?.message} {...register('email', rules.email)} />
          <Input label={t('Phone number')} type="tel" icon={Phone} placeholder="+998 90 123 45 67" autoComplete="tel" error={errors.phone?.message} {...register('phone', rules.phone)} />
        </div>
        <div>
          <Input label={t('Password')} type="password" icon={Lock} placeholder={t('At least 8 characters')} autoComplete="new-password" error={errors.password?.message} {...register('password', rules.password)} />
          {pw && (
            <div className="mt-2.5">
              <div className="flex gap-1.5">
                {[0, 1, 2, 3].map((i) => (
                  <span key={i} className={cn('h-1.5 flex-1 rounded-full transition-colors', i < strength.score ? STRENGTH_COLORS[strength.score] : 'bg-slate-200 dark:bg-slate-800')} />
                ))}
              </div>
              <p className="mt-1.5 text-xs text-muted">
                {t('Strength:')} <span className="font-semibold text-slate-700 dark:text-slate-300">{t(strength.label)}</span>
              </p>
            </div>
          )}
        </div>
        <Input
          label={t('Confirm password')}
          type="password"
          icon={Lock}
          placeholder={t('Repeat your password')}
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          {...register('confirmPassword', {
            required: 'Please confirm your password',
            validate: (v) => v === pw || 'Passwords do not match',
          })}
        />
        <div>
          <label className="flex cursor-pointer items-start gap-2.5 text-sm text-slate-600 dark:text-slate-400">
            <input type="checkbox" className="mt-0.5 h-4 w-4 rounded accent-brand-600" {...register('terms', { required: 'You must accept the terms to continue' })} />
            <span>{t('I agree to the Terms of Service and Privacy Policy.')}</span>
          </label>
          {errors.terms && <p className="mt-1.5 text-xs font-medium text-rose-600">{t(errors.terms.message)}</p>}
        </div>
        <Button type="submit" size="lg" className="w-full" loading={isSubmitting} iconRight={ArrowRight}>
          {isSubmitting ? t('Creating account…') : t('Create account')}
        </Button>
      </form>

      <p className="mt-8 text-center text-sm text-muted">
        {t('Already have an account?')}{' '}
        <Link to="/login" className="font-semibold text-brand-600 hover:text-brand-700 dark:text-brand-400">
          {t('Sign in')}
        </Link>
      </p>
    </div>
  );
}
