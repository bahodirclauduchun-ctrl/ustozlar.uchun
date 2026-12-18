import { useEffect, useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { useSearchParams } from 'react-router-dom';
import { User, Lock, Bell, Palette, Database, Mail, Phone, Building2, BookOpen, Sun, Moon, Check, ShieldCheck, RefreshCw, Cloud, Languages } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import Button from '../components/common/Button';
import Toggle from '../components/common/Toggle';
import PhotoUpload from '../components/common/PhotoUpload';
import { Input, Textarea } from '../components/common/FormField';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { useData } from '../context/DataContext';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { rules, passwordStrength } from '../utils/validators';
import { cn } from '../utils/helpers';
import { useT, useI18n, LANGUAGES } from '../i18n';

const TABS = [
  { value: 'profile', label: 'Profile', icon: User, desc: 'Your personal information' },
  { value: 'security', label: 'Password', icon: Lock, desc: 'Change your password' },
  { value: 'preferences', label: 'Notifications', icon: Bell, desc: 'Choose what you hear about' },
  { value: 'appearance', label: 'Appearance', icon: Palette, desc: 'Theme and language' },
  { value: 'data', label: 'Data', icon: Database, desc: 'Your cloud workspace' },
];

function Section({ title, description, children, footer }) {
  return (
    <div className="card">
      <div className="border-b border-slate-100 px-6 py-5 dark:border-slate-800">
        <h2 className="text-base font-semibold text-strong">{title}</h2>
        {description && <p className="mt-0.5 text-sm text-muted">{description}</p>}
      </div>
      <div className="px-6 py-5">{children}</div>
      {footer && <div className="flex justify-end gap-2 border-t border-slate-100 bg-slate-50/60 px-6 py-4 dark:border-slate-800 dark:bg-slate-900/60">{footer}</div>}
    </div>
  );
}

function ProfileTab() {
  const t = useT();
  const { user, updateProfile } = useAuth();
  const toast = useToast();
  const { register, handleSubmit, reset, control, watch, formState: { errors, isSubmitting, isDirty } } = useForm({ defaultValues: user });

  const onSubmit = async (values) => {
    try {
      const { id, createdAt, preferences, email, ...changes } = values;
      const u = await updateProfile(changes);
      reset(u);
      toast.success(t('Profile updated'), t('Your changes have been saved.'));
    } catch (e) {
      toast.error(t('Could not save'), t(e.message));
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <Section
        title={t('Teacher profile')}
        description={t('This is how you appear across the workspace.')}
        footer={
          <>
            <Button variant="secondary" disabled={!isDirty} onClick={() => reset(user)}>{t('Discard')}</Button>
            <Button type="submit" loading={isSubmitting} disabled={!isDirty}>{t('Save changes')}</Button>
          </>
        }
      >
        <Controller name="avatar" control={control} render={({ field }) => <PhotoUpload name={watch('fullName')} value={field.value} onChange={(v) => field.onChange(v)} size="xl" />} />
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <Input label={t('Full name')} required icon={User} error={errors.fullName?.message} {...register('fullName', rules.fullName)} />
          <Input label={t('Email')} type="email" icon={Mail} readOnly className="cursor-not-allowed opacity-70" hint={t('Email is your sign-in address and can’t be changed here.')} {...register('email')} />
          <Input label={t('Phone number')} required icon={Phone} error={errors.phone?.message} {...register('phone', rules.phone)} />
          <Input label={t('Subjects taught')} icon={BookOpen} placeholder={t('e.g. Mathematics')} {...register('subject')} />
          <Input label={t('School')} icon={Building2} placeholder={t('Where do you teach?')} containerClassName="sm:col-span-2" {...register('school')} />
          <Textarea label={t('Bio')} rows={3} placeholder={t('A short introduction…')} containerClassName="sm:col-span-2" error={errors.bio?.message} {...register('bio', { maxLength: { value: 300, message: 'Keep it under 300 characters' } })} />
        </div>
      </Section>
    </form>
  );
}

function SecurityTab() {
  const t = useT();
  const { changePassword } = useAuth();
  const toast = useToast();
  const { register, handleSubmit, reset, watch, setError, formState: { errors, isSubmitting } } = useForm({ defaultValues: { current: '', next: '', confirm: '' } });
  const next = watch('next');
  const strength = passwordStrength(next);

  const onSubmit = async ({ current, next: pw }) => {
    try {
      await changePassword(current, pw);
      reset();
      toast.success(t('Password changed'), t('Use your new password next time you sign in.'));
    } catch (e) {
      setError('current', { message: e.message });
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <Section
        title={t('Change password')}
        description={t('Enter your current password, then choose a new one.')}
        footer={<Button type="submit" loading={isSubmitting} icon={ShieldCheck}>{t('Update password')}</Button>}
      >
        <div className="max-w-md space-y-4">
          <Input label={t('Current password')} type="password" error={errors.current?.message} {...register('current', { required: 'Enter your current password' })} />
          <div>
            <Input
              label={t('New password')}
              type="password"
              error={errors.next?.message}
              {...register('next', { ...rules.password, validate: (v, vals) => v !== vals.current || 'New password must be different' })}
            />
            {next && (
              <div className="mt-2 flex items-center gap-2">
                <div className="flex flex-1 gap-1">
                  {[0, 1, 2, 3].map((i) => (
                    <span key={i} className={cn('h-1.5 flex-1 rounded-full', i < strength.score ? ['bg-rose-500', 'bg-rose-500', 'bg-amber-500', 'bg-blue-500', 'bg-emerald-500'][strength.score] : 'bg-slate-200 dark:bg-slate-800')} />
                  ))}
                </div>
                <span className="text-xs text-muted">{t(strength.label)}</span>
              </div>
            )}
          </div>
          <Input label={t('Confirm new password')} type="password" error={errors.confirm?.message} {...register('confirm', { required: 'Confirm the new password', validate: (v, vals) => v === vals.next || 'Passwords do not match' })} />
        </div>
      </Section>
    </form>
  );
}

const PREFS = [
  { key: 'emailNotifications', label: 'Email notifications', description: 'Receive important updates by email.' },
  { key: 'smsNotifications', label: 'SMS notifications', description: 'Get text messages for urgent alerts.' },
  { key: 'attendanceAlerts', label: 'Attendance alerts', description: 'Notify me when a student misses 3 lessons in a row.' },
  { key: 'gradeUpdates', label: 'Grade reminders', description: 'Remind me about assessments that still need grading.' },
  { key: 'weeklyReport', label: 'Weekly summary', description: 'A Monday digest of attendance and performance.' },
];

function PreferencesTab() {
  const t = useT();
  const { user, updateProfile } = useAuth();
  const toast = useToast();
  const [prefs, setPrefs] = useState(user.preferences ?? {});
  const [saving, setSaving] = useState(false);
  const dirty = JSON.stringify(prefs) !== JSON.stringify(user.preferences ?? {});

  const save = async () => {
    setSaving(true);
    try {
      await updateProfile({ preferences: prefs });
      toast.success(t('Preferences saved'));
    } catch (e) {
      toast.error(t('Could not save'), t(e.message));
    }
    setSaving(false);
  };

  return (
    <Section
      title={t('Notification preferences')}
      description={t('Decide which notifications you want to receive.')}
      footer={
        <>
          <Button variant="secondary" disabled={!dirty} onClick={() => setPrefs(user.preferences ?? {})}>{t('Discard')}</Button>
          <Button loading={saving} disabled={!dirty} onClick={save}>{t('Save preferences')}</Button>
        </>
      }
    >
      <div className="-my-2 divide-y divide-slate-100 dark:divide-slate-800">
        {PREFS.map((p) => (
          <Toggle key={p.key} id={p.key} label={t(p.label)} description={t(p.description)} checked={!!prefs[p.key]} onChange={(v) => setPrefs((s) => ({ ...s, [p.key]: v }))} />
        ))}
      </div>
    </Section>
  );
}

function AppearanceTab() {
  const t = useT();
  const { lang, setLang } = useI18n();
  const { theme, setTheme } = useTheme();
  const toast = useToast();
  const options = [
    { value: 'light', label: 'Light', icon: Sun, preview: 'bg-slate-50', bar: 'bg-white', line: 'bg-slate-200' },
    { value: 'dark', label: 'Dark', icon: Moon, preview: 'bg-slate-950', bar: 'bg-slate-900', line: 'bg-slate-700' },
  ];
  return (
    <div className="space-y-6">
    <Section title={t('Theme')} description={t('Choose how ustoz.biz looks to you. Saved on this device.')}>
      <div className="grid gap-4 sm:grid-cols-2">
        {options.map((o) => {
          const active = theme === o.value;
          const Icon = o.icon;
          return (
            <button
              key={o.value}
              onClick={() => {
                setTheme(o.value);
                toast.info(t(`${o.label} mode enabled`));
              }}
              className={cn('rounded-2xl border-2 p-2 text-left transition', active ? 'border-brand-500 shadow-glow' : 'border-slate-200 hover:border-slate-300 dark:border-slate-700')}
            >
              <div className={cn('flex h-32 gap-2 rounded-xl p-3', o.preview)}>
                <div className={cn('w-1/4 space-y-1.5 rounded-lg p-2', o.bar)}>
                  <div className="h-2 w-3/4 rounded bg-brand-500" />
                  <div className={cn('h-1.5 rounded', o.line)} />
                  <div className={cn('h-1.5 rounded', o.line)} />
                  <div className={cn('h-1.5 w-2/3 rounded', o.line)} />
                </div>
                <div className="flex-1 space-y-2">
                  <div className={cn('h-10 rounded-lg', o.bar)} />
                  <div className="grid grid-cols-2 gap-2">
                    <div className={cn('h-14 rounded-lg', o.bar)} />
                    <div className={cn('h-14 rounded-lg', o.bar)} />
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-between px-2 py-3">
                <span className="flex items-center gap-2 text-sm font-semibold text-strong"><Icon className="h-4 w-4" />{t(o.label)}</span>
                {active && <span className="flex h-5 w-5 items-center justify-center rounded-full bg-brand-600 text-white"><Check className="h-3 w-3" /></span>}
              </div>
            </button>
          );
        })}
      </div>
    </Section>
    <Section title={t('Language')} description={t('Choose the interface language. Saved on this device.')}>
      <div className="grid gap-3 sm:grid-cols-2">
        {LANGUAGES.map((l) => {
          const active = lang === l.code;
          return (
            <button
              key={l.code}
              onClick={() => setLang(l.code)}
              className={cn('flex items-center gap-3 rounded-xl border-2 px-4 py-3 text-left transition', active ? 'border-brand-500 bg-brand-50/50 dark:bg-brand-500/10' : 'border-slate-200 hover:border-slate-300 dark:border-slate-700')}
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-xs font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">{l.short}</span>
              <span className="flex-1 text-sm font-semibold text-strong">{l.label}</span>
              {active ? <span className="flex h-5 w-5 items-center justify-center rounded-full bg-brand-600 text-white"><Check className="h-3 w-3" /></span> : <Languages className="h-4 w-4 text-slate-400" />}
            </button>
          );
        })}
      </div>
    </Section>
    </div>
  );
}

function DataTab() {
  const t = useT();
  const { students, classes, grades, attendance, lessons, reload } = useData();
  const toast = useToast();
  const [busy, setBusy] = useState(false);

  const refresh = async () => {
    setBusy(true);
    try {
      await reload();
      toast.success(t('Data refreshed'));
    } catch (e) {
      toast.error(t('Could not refresh'), t(e.message));
    }
    setBusy(false);
  };

  const items = [
    ['Classes', classes.length],
    ['Students', students.length],
    ['Grades', grades.length],
    ['Attendance', attendance.length],
    ['Lessons', lessons.length],
  ];

  return (
    <Section
      title={t('Workspace data')}
      description={t('All your data is stored securely in the cloud (Supabase) and is available on any device you sign in from.')}
      footer={<Button variant="secondary" icon={RefreshCw} loading={busy} onClick={refresh}>{t('Refresh data')}</Button>}
    >
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {items.map(([l, n]) => (
          <div key={l} className="rounded-xl bg-slate-50 p-3 text-center dark:bg-slate-800/60">
            <p className="text-xl font-bold text-strong">{n}</p>
            <p className="text-xs text-muted">{t(l)}</p>
            <p className="mt-1 flex items-center justify-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-emerald-500"><Cloud className="h-3 w-3" />Supabase</p>
          </div>
        ))}
      </div>
    </Section>
  );
}

export default function Settings() {
  const t = useT();
  useDocumentTitle(t('Settings'));
  const [params, setParams] = useSearchParams();
  const initial = TABS.some((x) => x.value === params.get('tab')) ? params.get('tab') : 'profile';
  const [tab, setTab] = useState(initial);

  useEffect(() => {
    const v = params.get('tab');
    if (v && TABS.some((x) => x.value === v)) setTab(v);
  }, [params]);

  const select = (value) => {
    setTab(value);
    setParams({ tab: value }, { replace: true });
  };

  return (
    <>
      <PageHeader title={t('Settings')} description={t('Manage your profile, security and preferences.')} breadcrumbs={[{ label: t('Dashboard'), to: '/dashboard' }, { label: t('Settings') }]} />
      <div className="grid gap-6 lg:grid-cols-[260px,1fr]">
        <nav className="card no-scrollbar flex gap-1 overflow-x-auto p-2 lg:flex-col lg:self-start">
          {TABS.map(({ value, label, icon: Icon, desc }) => (
            <button
              key={value}
              onClick={() => select(value)}
              className={cn(
                'flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-left transition',
                tab === value ? 'bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-200' : 'text-slate-600 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-800/60'
              )}
            >
              <Icon className="h-[18px] w-[18px]" />
              <div>
                <p className="text-sm font-semibold">{t(label)}</p>
                <p className="hidden text-xs text-muted lg:block">{t(desc)}</p>
              </div>
            </button>
          ))}
        </nav>
        <div className="min-w-0">
          {tab === 'profile' && <ProfileTab />}
          {tab === 'security' && <SecurityTab />}
          {tab === 'preferences' && <PreferencesTab />}
          {tab === 'appearance' && <AppearanceTab />}
          {tab === 'data' && <DataTab />}
        </div>
      </div>
    </>
  );
}
