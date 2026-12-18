import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { CalendarPlus, CalendarCog, Trash2, Clock, MapPin } from 'lucide-react';
import Modal from '../common/Modal';
import Button from '../common/Button';
import { Input, Select, Textarea } from '../common/FormField';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import { useConfirm } from '../../context/ConfirmContext';
import { DAYS, timeToMinutes, formatTime } from '../../utils/helpers';
import { useT } from '../../i18n';

const blank = { classId: '', subject: '', title: '', day: 0, start: '09:00', end: '10:00', location: '', notes: '' };

export default function LessonFormModal({ open, onClose, lesson, preset }) {
  const { classes, lessons, addLesson, updateLesson, deleteLesson } = useData();
  const toast = useToast();
  const confirm = useConfirm();
  const t = useT();
  const editing = !!lesson;
  const { register, handleSubmit, reset, setValue, formState: { errors, isSubmitting } } = useForm({ defaultValues: blank });

  useEffect(() => {
    if (open) reset(lesson ? { ...blank, ...lesson } : { ...blank, ...preset });
  }, [open, lesson, preset, reset]);

  const onClassChange = (e) => {
    const cls = classes.find((c) => c.id === e.target.value);
    setValue('classId', e.target.value, { shouldValidate: true });
    if (cls) {
      setValue('subject', cls.subject, { shouldValidate: true });
      setValue('title', cls.name);
      setValue('location', cls.room ?? '');
    }
  };

  const findConflict = (v) => {
    const s = timeToMinutes(v.start);
    const e = timeToMinutes(v.end);
    return lessons.find(
      (l) => l.id !== lesson?.id && Number(l.day) === Number(v.day) && timeToMinutes(l.start) < e && s < timeToMinutes(l.end)
    );
  };

  const onSubmit = async (values) => {
    const clean = { ...values, day: Number(values.day) };
    const conflict = findConflict(clean);
    if (conflict) {
      toast.error(
        t('Time conflict'),
        t('Overlaps with {title} ({start}–{end}) on {day}.', { title: conflict.title, start: formatTime(conflict.start), end: formatTime(conflict.end), day: t(DAYS[clean.day]) })
      );
      return;
    }
    try {
      if (editing) {
        await updateLesson(lesson.id, clean);
        toast.success(t('Lesson updated'), `${clean.title} · ${t(DAYS[clean.day])} ${formatTime(clean.start)}`);
      } else {
        await addLesson(clean);
        toast.success(t('Lesson scheduled'), `${clean.title} · ${t(DAYS[clean.day])} ${formatTime(clean.start)}`);
      }
      onClose();
    } catch (err) {
      toast.error(t('Couldn’t save lesson'), t(err.message));
    }
  };

  const handleDelete = async () => {
    const ok = await confirm({
      title: t('Delete this lesson?'),
      message: t('{title} on {day} at {time} will be removed from your timetable.', { title: lesson.title, day: t(DAYS[lesson.day]), time: formatTime(lesson.start) }),
      confirmText: 'Delete lesson',
    });
    if (!ok) return;
    try {
      await deleteLesson(lesson.id);
      toast.success(t('Lesson deleted'));
      onClose();
    } catch (err) {
      toast.error(t('Couldn’t delete lesson'), t(err.message));
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      icon={editing ? CalendarCog : CalendarPlus}
      title={t(editing ? 'Edit lesson' : 'Schedule a lesson')}
      description={t('Lessons repeat every week on the chosen day.')}
      footer={
        <>
          {editing && <Button variant="danger-soft" icon={Trash2} className="sm:mr-auto" onClick={handleDelete}>{t('Delete')}</Button>}
          <Button variant="secondary" onClick={onClose}>{t('Cancel')}</Button>
          <Button type="submit" form="lesson-form" loading={isSubmitting}>{t(editing ? 'Save changes' : 'Add lesson')}</Button>
        </>
      }
    >
      <form id="lesson-form" onSubmit={handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-2" noValidate>
        <Select
          label={t('Class')}
          required
          placeholder={t('Select class')}
          options={classes.map((c) => ({ value: c.id, label: c.name }))}
          error={errors.classId?.message}
          containerClassName="sm:col-span-2"
          {...register('classId', { required: 'Choose a class' })}
          onChange={onClassChange}
        />
        <Input label={t('Subject')} required placeholder={t('e.g. Mathematics')} error={errors.subject?.message} {...register('subject', { required: 'Subject is required' })} />
        <Input label={t('Lesson title')} required placeholder={t('e.g. Algebra I')} error={errors.title?.message} {...register('title', { required: 'Title is required' })} />
        <Select label={t('Day')} options={DAYS.map((d, i) => ({ value: i, label: t(d) }))} {...register('day')} containerClassName="sm:col-span-2" />
        <Input label={t('Start time')} required type="time" icon={Clock} error={errors.start?.message} {...register('start', { required: 'Required' })} />
        <Input
          label={t('End time')}
          required
          type="time"
          icon={Clock}
          error={errors.end?.message}
          {...register('end', {
            required: 'Required',
            validate: (v, values) => timeToMinutes(v) > timeToMinutes(values.start) || 'Must be after start time',
          })}
        />
        <Input label={t('Classroom / location')} icon={MapPin} placeholder={t('e.g. Room 204')} containerClassName="sm:col-span-2" {...register('location')} />
        <Textarea label={t('Notes')} rows={2} placeholder={t('Optional')} containerClassName="sm:col-span-2" {...register('notes')} />
      </form>
    </Modal>
  );
}
