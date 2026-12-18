import { useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { FolderPlus, FolderCog, Check } from 'lucide-react';
import Modal from '../common/Modal';
import Button from '../common/Button';
import { Input, Select, Textarea, Field } from '../common/FormField';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import { CLASS_STATUSES, SUBJECT_COLORS } from '../../utils/constants';
import { rules } from '../../utils/validators';
import { cn } from '../../utils/helpers';
import { useT } from '../../i18n';

const SUBJECTS = ['Mathematics', 'Physics', 'Chemistry', 'Biology', 'English', 'History', 'Geography', 'Computer Science', 'Art', 'Music'];

const blank = { name: '', subject: '', description: '', schedule: '', room: '', status: 'active', color: 'indigo' };

export default function ClassFormModal({ open, onClose, cls, onSaved }) {
  const { classes, addClass, updateClass } = useData();
  const toast = useToast();
  const t = useT();
  const editing = !!cls;
  const { register, handleSubmit, reset, control, formState: { errors, isSubmitting } } = useForm({ defaultValues: blank });

  useEffect(() => {
    if (open) reset(cls ? { ...blank, ...cls } : blank);
  }, [open, cls, reset]);

  const onSubmit = async (values) => {
    const clean = { ...values, name: values.name.trim(), subject: values.subject.trim() };
    try {
      if (editing) {
        await updateClass(cls.id, clean);
        toast.success(t('Class updated'), t('“{name}” was saved.', { name: clean.name }));
      } else {
        const created = await addClass(clean);
        toast.success(t('Class created'), t('“{name}” is ready. Add students next.', { name: clean.name }));
        onSaved?.(created);
      }
      onClose();
    } catch (e) {
      toast.error(editing ? t('Could not update class') : t('Could not create class'), t(e.message));
    }
  };

  const uniqueName = (v) =>
    !classes.some((c) => c.name.toLowerCase() === v.trim().toLowerCase() && c.id !== cls?.id) || 'You already have a class with this name';

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      icon={editing ? FolderCog : FolderPlus}
      title={editing ? t('Edit class') : t('Create a new class')}
      description={t('Classes group your students, attendance and timetable.')}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>{t('Cancel')}</Button>
          <Button type="submit" form="class-form" loading={isSubmitting}>{editing ? t('Save changes') : t('Create class')}</Button>
        </>
      }
    >
      <form id="class-form" onSubmit={handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-2" noValidate>
        <Input label={t('Class name')} required placeholder={t('e.g. Algebra I')} error={errors.name?.message} {...register('name', { ...rules.required('Class name'), validate: uniqueName, maxLength: { value: 50, message: 'Name is too long' } })} />
        <div>
          <Input label={t('Subject')} required placeholder={t('e.g. Mathematics')} list="subject-options" error={errors.subject?.message} {...register('subject', rules.required('Subject'))} />
          <datalist id="subject-options">{SUBJECTS.map((s) => <option key={s} value={t(s)} />)}</datalist>
        </div>
        <Textarea label={t('Description')} placeholder={t('What will students learn?')} containerClassName="sm:col-span-2" error={errors.description?.message} {...register('description', { maxLength: { value: 300, message: 'Keep it under 300 characters' } })} />
        <Input label={t('Schedule')} required placeholder={t('e.g. Mon, Wed · 09:00–10:30')} error={errors.schedule?.message} {...register('schedule', rules.required('Schedule'))} hint={t('Shown on class cards. Add exact slots in Timetable.')} />
        <Input label={t('Room / location')} placeholder={t('e.g. Room 204')} {...register('room')} />
        <Select label={t('Status')} options={Object.entries(CLASS_STATUSES).map(([value, s]) => ({ value, label: t(s.label) }))} {...register('status')} />
        <Controller
          name="color"
          control={control}
          render={({ field }) => (
            <Field label={t('Color')}>
              <div className="flex flex-wrap gap-2 pt-1">
                {SUBJECT_COLORS.map((c) => (
                  <button
                    key={c.key}
                    type="button"
                    onClick={() => field.onChange(c.key)}
                    className={cn('flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br text-white ring-offset-2 transition hover:scale-110 dark:ring-offset-slate-900', c.grad, field.value === c.key && 'ring-2 ring-slate-900 dark:ring-white')}
                    aria-label={c.key}
                  >
                    {field.value === c.key && <Check className="h-4 w-4" />}
                  </button>
                ))}
              </div>
            </Field>
          )}
        />
      </form>
    </Modal>
  );
}
