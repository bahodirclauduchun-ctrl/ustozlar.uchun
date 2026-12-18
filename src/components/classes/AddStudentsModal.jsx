import { useEffect, useMemo, useState } from 'react';
import { UserPlus, Check, Users } from 'lucide-react';
import Modal from '../common/Modal';
import Button from '../common/Button';
import Avatar from '../common/Avatar';
import SearchInput from '../common/SearchInput';
import EmptyState from '../common/EmptyState';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import useLookups from '../../hooks/useLookups';
import { cn } from '../../utils/helpers';
import { useT } from '../../i18n';

export default function AddStudentsModal({ open, onClose, cls, onCreateNew }) {
  const { students, assignStudents } = useData();
  const { classById } = useLookups();
  const toast = useToast();
  const t = useT();
  const [saving, setSaving] = useState(false);
  const [selected, setSelected] = useState([]);
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (open) {
      setSelected([]);
      setQuery('');
    }
  }, [open]);

  const candidates = useMemo(() => {
    const term = query.toLowerCase();
    return students
      .filter((s) => s.classId !== cls?.id)
      .filter((s) => !term || s.fullName.toLowerCase().includes(term) || s.email.toLowerCase().includes(term))
      .sort((a, b) => Number(!!a.classId) - Number(!!b.classId) || a.fullName.localeCompare(b.fullName));
  }, [students, cls, query]);

  const toggle = (id) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const allSelected = candidates.length > 0 && candidates.every((c) => selected.includes(c.id));

  const submit = async () => {
    setSaving(true);
    try {
      await assignStudents(cls.id, selected);
      toast.success(t('Students added'), t('{n} students added to {cls}.', { n: selected.length, cls: cls.name }));
      onClose();
    } catch (e) {
      toast.error(t('Could not add students'), t(e.message));
    }
    setSaving(false);
  };

  if (!cls) return null;

  return (
    <Modal
      open={open}
      onClose={onClose}
      icon={UserPlus}
      title={t('Add students to {cls}', { cls: cls.name })}
      description={t('Students already in another class will be moved here.')}
      footer={
        <>
          {onCreateNew && <Button variant="ghost" className="sm:mr-auto" onClick={onCreateNew}>{t('Create new student')}</Button>}
          <Button variant="secondary" onClick={onClose}>{t('Cancel')}</Button>
          <Button onClick={submit} loading={saving} disabled={!selected.length}>{t('Add {n} students', { n: selected.length })}</Button>
        </>
      }
    >
      <SearchInput value={query} onChange={setQuery} placeholder={t('Search students…')} />
      {candidates.length === 0 ? (
        <EmptyState compact icon={Users} title={t('No students available')} description={query ? t('No students match your search.') : t('Every student is already in this class.')} />
      ) : (
        <>
          <div className="mt-4 flex items-center justify-between text-xs text-muted">
            <span>{t('{n} available', { n: candidates.length })}</span>
            <button className="font-semibold text-brand-600 hover:underline dark:text-brand-400" onClick={() => setSelected(allSelected ? [] : candidates.map((c) => c.id))}>
              {allSelected ? t('Clear selection') : t('Select all')}
            </button>
          </div>
          <ul className="mt-2 max-h-80 space-y-1 overflow-y-auto">
            {candidates.map((s) => {
              const on = selected.includes(s.id);
              return (
                <li key={s.id}>
                  <button
                    onClick={() => toggle(s.id)}
                    className={cn('flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition', on ? 'border-brand-300 bg-brand-50/60 dark:border-brand-500/40 dark:bg-brand-500/10' : 'border-transparent hover:bg-slate-50 dark:hover:bg-slate-800/50')}
                  >
                    <span className={cn('flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition', on ? 'border-brand-600 bg-brand-600 text-white' : 'border-slate-300 dark:border-slate-600')}>
                      {on && <Check className="h-3.5 w-3.5" />}
                    </span>
                    <Avatar name={s.fullName} src={s.photo} size="xs" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-strong">{s.fullName}</p>
                      <p className="truncate text-xs text-muted">{s.classId ? t('Currently in {cls}', { cls: classById[s.classId]?.name }) : t('Unassigned')}</p>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </Modal>
  );
}
