import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { GraduationCap, PenSquare } from 'lucide-react';
import Modal from '../common/Modal';
import Button from '../common/Button';
import { Input, Select, Textarea } from '../common/FormField';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import { GRADE_TYPES } from '../../utils/constants';
import { toISODate, letterGrade, round } from '../../utils/helpers';
import { useT } from '../../i18n';

const blank = { classId: '', studentId: '', subject: '', title: '', type: 'Assignment', score: '', maxScore: 100, date: toISODate(), comment: '' };

export default function GradeFormModal({ open, onClose, grade, defaultClassId, defaultStudentId }) {
  const { classes, students, addGrade, updateGrade } = useData();
  const toast = useToast();
  const t = useT();
  const editing = !!grade;
  const { register, handleSubmit, reset, watch, setValue, formState: { errors, isSubmitting } } = useForm({ defaultValues: blank });

  useEffect(() => {
    if (!open) return;
    if (grade) return reset({ ...blank, ...grade });
    const student = students.find((s) => s.id === defaultStudentId);
    const classId = student?.classId || defaultClassId || '';
    const cls = classes.find((c) => c.id === classId);
    reset({ ...blank, date: toISODate(), classId, studentId: defaultStudentId || '', subject: cls?.subject ?? '' });
  }, [open, grade, defaultClassId, defaultStudentId, reset, students, classes]);

  const classId = watch('classId');
  const score = Number(watch('score'));
  const max = Number(watch('maxScore')) || 100;
  const pct = watch('score') !== '' && !Number.isNaN(score) ? round((score / max) * 100, 1) : null;
  const roster = students.filter((s) => s.classId === classId).sort((a, b) => a.fullName.localeCompare(b.fullName));

  const onClassChange = (e) => {
    const cls = classes.find((c) => c.id === e.target.value);
    setValue('classId', e.target.value, { shouldValidate: true });
    setValue('studentId', '');
    if (cls) setValue('subject', cls.subject, { shouldValidate: true });
  };

  const onSubmit = async (values) => {
    const clean = { ...values, score: Number(values.score), maxScore: Number(values.maxScore), title: values.title.trim(), comment: values.comment?.trim() ?? '' };
    try {
      if (editing) {
        await updateGrade(grade.id, clean);
        toast.success(t('Grade updated'), t('“{title}” was saved.', { title: clean.title }));
      } else {
        await addGrade(clean);
        const name = students.find((s) => s.id === clean.studentId)?.fullName ?? '';
        toast.success(t('Grade added'), `${name} · ${clean.title} · ${round((clean.score / clean.maxScore) * 100)}%`);
      }
      onClose();
    } catch (err) {
      toast.error(t('Couldn’t save grade'), t(err.message));
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      icon={editing ? PenSquare : GraduationCap}
      title={t(editing ? 'Edit grade' : 'Add a new grade')}
      description={t('Record an assessment result with optional feedback.')}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>{t('Cancel')}</Button>
          <Button type="submit" form="grade-form" loading={isSubmitting}>{t(editing ? 'Save changes' : 'Add grade')}</Button>
        </>
      }
    >
      <form id="grade-form" onSubmit={handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-2" noValidate>
        <Select
          label={t('Class')}
          required
          placeholder={t('Select class')}
          options={classes.map((c) => ({ value: c.id, label: c.name }))}
          error={errors.classId?.message}
          {...register('classId', { required: 'Choose a class' })}
          onChange={onClassChange}
        />
        <Select
          label={t('Student')}
          required
          placeholder={t(classId ? (roster.length ? 'Select student' : 'No students in class') : 'Select a class first')}
          disabled={!classId}
          options={roster.map((s) => ({ value: s.id, label: s.fullName }))}
          error={errors.studentId?.message}
          {...register('studentId', { required: 'Choose a student' })}
        />
        <Input label={t('Subject')} required placeholder={t('e.g. Mathematics')} error={errors.subject?.message} {...register('subject', { required: 'Subject is required' })} />
        <Select label={t('Type')} options={GRADE_TYPES.map((x) => ({ value: x, label: t(x) }))} {...register('type')} />
        <Input label={t('Assignment / exam name')} required placeholder={t('e.g. Midterm Exam')} containerClassName="sm:col-span-2" error={errors.title?.message} {...register('title', { required: 'Name the assessment', maxLength: { value: 80, message: 'Too long' } })} />
        <div className="grid grid-cols-2 gap-3">
          <Input
            label={t('Score')}
            required
            type="number"
            step="0.5"
            placeholder="0"
            error={errors.score?.message}
            {...register('score', {
              required: 'Required',
              min: { value: 0, message: 'Min 0' },
              validate: (v, values) => Number(v) <= Number(values.maxScore) || 'Exceeds max',
            })}
          />
          <Input label={t('Out of')} type="number" error={errors.maxScore?.message} {...register('maxScore', { required: 'Required', min: { value: 1, message: 'Min 1' } })} />
        </div>
        <Input label={t('Date')} required type="date" error={errors.date?.message} {...register('date', { required: 'Date is required' })} />
        {pct !== null && pct >= 0 && pct <= 100 && (
          <div className="flex items-center gap-3 rounded-xl bg-slate-50 px-4 py-3 dark:bg-slate-800/60 sm:col-span-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-brand-500 to-blue-600 text-lg font-bold text-white">{letterGrade(pct)}</div>
            <div className="flex-1">
              <p className="text-sm font-semibold text-strong">{pct}%</p>
              <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                <div className="h-full rounded-full bg-brand-500 transition-all" style={{ width: `${pct}%` }} />
              </div>
            </div>
          </div>
        )}
        <Textarea label={t('Teacher’s comment')} placeholder={t('Feedback for the student…')} rows={3} containerClassName="sm:col-span-2" {...register('comment', { maxLength: { value: 400, message: 'Keep it under 400 characters' } })} error={errors.comment?.message} />
      </form>
    </Modal>
  );
}
