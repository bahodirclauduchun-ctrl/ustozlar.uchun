import { Link, useNavigate } from 'react-router-dom';
import { Eye, Pencil, Trash2, Mail, Phone } from 'lucide-react';
import Avatar from '../common/Avatar';
import Badge from '../common/Badge';
import { STUDENT_STATUSES, colorByKey } from '../../utils/constants';
import { formatDate, cn } from '../../utils/helpers';
import { useT } from '../../i18n';

function ClassChip({ cls }) {
  const t = useT();
  if (!cls) return <span className="text-sm text-slate-400">{t('Unassigned')}</span>;
  const c = colorByKey(cls.color);
  return (
    <span className={cn('inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-medium', c.bg, c.text)}>
      <span className={cn('h-1.5 w-1.5 rounded-full', c.dot)} />
      {cls.name}
    </span>
  );
}

function RowActions({ student, onEdit, onDelete }) {
  const navigate = useNavigate();
  const t = useT();
  return (
    <div className="flex items-center justify-end gap-0.5">
      <button className="icon-btn" title={t('View profile')} onClick={() => navigate(`/students/${student.id}`)}>
        <Eye className="h-4 w-4" />
      </button>
      <button className="icon-btn" title={t('Edit')} onClick={() => onEdit(student)}>
        <Pencil className="h-4 w-4" />
      </button>
      <button className="icon-btn hover:!bg-rose-50 hover:!text-rose-600 dark:hover:!bg-rose-500/10" title={t('Delete')} onClick={() => onDelete(student)}>
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  );
}

export default function StudentTable({ students, classById, onEdit, onDelete, extra }) {
  const t = useT();
  return (
    <>
      {/* Desktop / tablet table */}
      <div className="hidden overflow-x-auto md:block">
        <table className="table">
          <thead>
            <tr>
              <th>{t('Student')}</th>
              <th className="hidden lg:table-cell">{t('Contact')}</th>
              <th>{t('Class')}</th>
              <th className="hidden xl:table-cell">{t('Enrolled')}</th>
              <th>{t('Status')}</th>
              {extra && <th>{extra.header}</th>}
              <th className="text-right">{t('Actions')}</th>
            </tr>
          </thead>
          <tbody>
            {students.map((s) => (
              <tr key={s.id}>
                <td>
                  <Link to={`/students/${s.id}`} className="group flex items-center gap-3">
                    <Avatar name={s.fullName} src={s.photo} />
                    <div>
                      <p className="font-semibold text-strong transition group-hover:text-brand-600 dark:group-hover:text-brand-400">{s.fullName}</p>
                      <p className="text-xs text-muted">#{s.id.split('_').pop().slice(-6).toUpperCase()}</p>
                    </div>
                  </Link>
                </td>
                <td className="hidden lg:table-cell">
                  <p className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
                    <Mail className="h-3.5 w-3.5 text-slate-400" /> {s.email}
                  </p>
                  <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted">
                    <Phone className="h-3 w-3" /> {s.phone}
                  </p>
                </td>
                <td>
                  <ClassChip cls={classById[s.classId]} />
                </td>
                <td className="hidden text-slate-600 dark:text-slate-400 xl:table-cell">{formatDate(s.enrollmentDate)}</td>
                <td>
                  <Badge tone={STUDENT_STATUSES[s.status]?.tone} dot>
                    {t(STUDENT_STATUSES[s.status]?.label)}
                  </Badge>
                </td>
                {extra && <td>{extra.render(s)}</td>}
                <td>
                  <RowActions student={s} onEdit={onEdit} onDelete={onDelete} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <ul className="divide-y divide-slate-100 dark:divide-slate-800 md:hidden">
        {students.map((s) => (
          <li key={s.id} className="flex items-start gap-3 px-4 py-4">
            <Link to={`/students/${s.id}`}>
              <Avatar name={s.fullName} src={s.photo} size="md" />
            </Link>
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-2">
                <Link to={`/students/${s.id}`} className="truncate font-semibold text-strong">
                  {s.fullName}
                </Link>
                <Badge tone={STUDENT_STATUSES[s.status]?.tone} dot>
                  {t(STUDENT_STATUSES[s.status]?.label)}
                </Badge>
              </div>
              <p className="truncate text-xs text-muted">{s.email}</p>
              <div className="mt-2 flex items-center justify-between gap-2">
                <ClassChip cls={classById[s.classId]} />
                <RowActions student={s} onEdit={onEdit} onDelete={onDelete} />
              </div>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
