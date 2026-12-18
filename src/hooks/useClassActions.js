import { useData } from '../context/DataContext';
import { useConfirm } from '../context/ConfirmContext';
import { useToast } from '../context/ToastContext';
import { useT } from '../i18n';

/** Confirmed delete flows shared by list and detail pages. */
export default function useClassActions() {
  const { deleteClass, removeFromClass } = useData();
  const confirm = useConfirm();
  const toast = useToast();
  const t = useT();

  const confirmDeleteClass = async (cls, rosterSize = 0) => {
    const ok = await confirm({
      title: t('Delete “{name}”?', { name: cls.name }),
      message: `${rosterSize ? `${t('{n} students will be unassigned (not deleted).', { n: rosterSize })} ` : ''}${t('Its timetable lessons and attendance history will be removed. This cannot be undone.')}`,
      confirmText: t('Delete class'),
    });
    if (!ok) return false;
    try {
      await deleteClass(cls.id);
      toast.success(t('Class deleted'), t('“{name}” was removed.', { name: cls.name }));
      return true;
    } catch (e) {
      toast.error(t('Could not delete class'), t(e.message));
      return false;
    }
  };

  const confirmRemoveStudent = async (student, cls) => {
    const ok = await confirm({
      title: t('Remove {name}?', { name: student.fullName }),
      message: t('They will be unassigned from {cls}. The student record and grades are kept.', { cls: cls.name }),
      confirmText: t('Remove'),
    });
    if (!ok) return false;
    try {
      await removeFromClass(student.id);
      toast.success(t('Student removed'), t('{name} was removed from {cls}.', { name: student.fullName, cls: cls.name }));
      return true;
    } catch (e) {
      toast.error(t('Could not update student'), t(e.message));
      return false;
    }
  };

  return { confirmDeleteClass, confirmRemoveStudent };
}
