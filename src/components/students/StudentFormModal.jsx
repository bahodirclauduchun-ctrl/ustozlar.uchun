import { useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { UserPlus, UserCog, Mail, Phone } from 'lucide-react';
import Modal from '../common/Modal';
import Button from '../common/Button';
import PhotoUpload from '../common/PhotoUpload';
import { Input, Select, Textarea } from '../common/FormField';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import { useT } from '../../i18n';
import { rules } from '../../utils/validators';
import { STUDENT_STATUSES } from '../../utils/constants';
import { toISODate } from '../../utils/helpers';

const blank = (classId = '') => ({
  fullName: '',
  email: '',
  phone: '',
  classId,
  enrollmentDate: toISODate(),
  status: 'active',
  photo: null,
  dateOfBirth: '',
  guardian: '',
  address: '',
  notes: '',
});

export default function StudentFormModal({ open, onClose, student, defaultClassId, onSaved }) {
  const { classes, students, addStudent, updateStudent } = useData();
  const toast = useToast();
  const t = useT();
  const editing = !!student;

  const { register, handleSubmit, reset, watch, control, formState: { errors, isSubmitting } } = useForm({ defaultValues: blank() });

  useEffect(() => {
    if (open) reset(student ? { ...blank(), ...student } : blank(defaultClassId));
  }, [open, student, defaultClassId, reset]);

  const onSubmit = async (values) => {
    const clean = { ...values, fullName: values.fullName.trim(), email: values.email.trim().toLowerCase() };
    try {
      if (editing) {
        await updateStudent(student.id, clean);
        toast.success(t('Student updated'), t('{name}’s details were saved.', { name: clean.fullName }));
      } else {
        const created = await addStudent(clean);
        toast.success(t('Student added'), t('{name} is now on your roster.', { name: clean.fullName }));
        onSaved?.(created);
      }
      onClose();
    } catch (e) {
      toast.error(t('Could not save student'), t(e.message));
    }
  };

  const emailTaken = (email) =>
    !students.some((s) => s.email.toLowerCase() === email.trim().toLowerCase() && s.id !== student?.id) || 'Another student already uses this email';

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      icon={editing ? UserCog : UserPlus}
      title={editing ? t('Edit student') : t('Add new student')}
      description={editing ? t('Update personal and enrollment details.') : t('Enroll a student and assign them to one of your classes.')}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>{t('Cancel')}</Button>
          <Button type="submit" form="student-form" loading={isSubmitting}>
            {editing ? t('Save changes') : t('Add student')}
          </Button>
        </>
      }
    >
      <form id="student-form" onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
        <Controller name="photo" control={control} render={({ field }) => <PhotoUpload name={watch('fullName')} value={field.value} onChange={field.onChange} />} />

        <div className="grid gap-4 sm:grid-cols-2">
          <Input label={t('Full name')} required placeholder={t('e.g. Emma Johnson')} error={errors.fullName?.message} containerClassName="sm:col-span-2" {...register('fullName', rules.fullName)} />
          <Input label={t('Email')} required type="email" icon={Mail} placeholder="student@school.edu" error={errors.email?.message} {...register('email', { ...rules.email, validate: emailTaken })} />
          <Input label={t('Phone number')} required type="tel" icon={Phone} placeholder="+998 90 123 45 67" error={errors.phone?.message} {...register('phone', rules.phone)} />
          <Select
            label={t('Assigned class')}
            placeholder={t('Unassigned')}
            options={classes.map((c) => ({ value: c.id, label: `${c.name} · ${c.subject}` }))}
            {...register('classId')}
          />
          <Input label={t('Enrollment date')} required type="date" error={errors.enrollmentDate?.message} {...register('enrollmentDate', rules.required('Enrollment date'))} />
          <Select label={t('Status')} options={Object.entries(STUDENT_STATUSES).map(([value, s]) => ({ value, label: t(s.label) }))} {...register('status')} />
          <Input label={t('Date of birth')} type="date" {...register('dateOfBirth')} />
          <Input label={t('Parent / guardian')} placeholder={t('Optional')} {...register('guardian')} />
          <Input label={t('Address')} placeholder={t('Optional')} {...register('address')} />
          <Textarea
            label={t('Notes')}
            placeholder={t('Learning needs, allergies, anything worth remembering…')}
            containerClassName="sm:col-span-2"
            error={errors.notes?.message}
            {...register('notes', { maxLength: { value: 500, message: 'Keep notes under 500 characters' } })}
          />
        </div>
      </form>
    </Modal>
  );
}
