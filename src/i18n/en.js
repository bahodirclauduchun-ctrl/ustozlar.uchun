/**
 * English. Keys are already English, so only plurals and keys whose
 * text differs from the key (activity.*) need entries here.
 */
const plural = (one, many) => ({ n }) => (Number(n) === 1 ? one : many).replace('{n}', n);

export default {
  '{n} students': plural('{n} student', '{n} students'),
  '{n} classes': plural('{n} class', '{n} classes'),
  '{n} events': plural('{n} event', '{n} events'),
  '{n} saved': plural('{n} saved', '{n} saved'),
  '{n} available': plural('{n} available', '{n} available'),
  '{n} grades': plural('{n} grade', '{n} grades'),
  '{n} results': plural('{n} result', '{n} results'),
  '{n} lessons': plural('{n} lesson', '{n} lessons'),
  '{n} unmarked': plural('{n} unmarked', '{n} unmarked'),
  'Last {n} lessons': plural('Last lesson', 'Last {n} lessons'),
  'Add {n} students': ({ n }) => (Number(n) === 1 ? 'Add 1 student' : `Add ${n} students`),
  '{n} students added to {cls}.': ({ n }) => (Number(n) === 1 ? '1 student added to {cls}.' : `${n} students added to {cls}.`),
  '{n} classes marked today': ({ n }) => (Number(n) === 1 ? '1 class marked today' : `${n} classes marked today`),
  '{n} students will be unassigned (not deleted).': ({ n }) =>
    Number(n) === 1 ? '1 student will be unassigned (not deleted).' : `${n} students will be unassigned (not deleted).`,
  '{n} students exported to CSV.': ({ n }) => (Number(n) === 1 ? '1 student exported to CSV.' : `${n} students exported to CSV.`),
  'Mark the remaining {n} students before saving.': ({ n }) =>
    Number(n) === 1 ? 'Mark the remaining student before saving.' : `Mark the remaining ${n} students before saving.`,
  '{n} classes · {s} enrolled students': ({ n, s }) =>
    `${n} class${Number(n) === 1 ? '' : 'es'} · ${s} enrolled student${Number(s) === 1 ? '' : 's'}`,
  '{n} students · {a} active': ({ n, a }) => `${n} student${Number(n) === 1 ? '' : 's'} · ${a} active`,
  'Last attendance taken {date} · {n} sessions total': ({ date, n }) =>
    `Last attendance taken ${date} · ${n} session${Number(n) === 1 ? '' : 's'} total`,

  'activity.student_added': 'Added {name} to your roster',
  'activity.student_updated': 'Updated {name}’s details',
  'activity.student_deleted': 'Removed {name} from your roster',
  'activity.class_created': 'Created class {name}',
  'activity.class_updated': 'Updated class {name}',
  'activity.class_deleted': 'Deleted class {name}',
  'activity.students_assigned': ({ count, cls }) => `Added ${count} student${Number(count) === 1 ? '' : 's'} to ${cls}`,
  'activity.student_removed': 'Removed {name} from {cls}',
  'activity.attendance_saved': 'Took attendance for {cls}',
  'activity.attendance_updated': 'Updated attendance for {cls}',
  'activity.attendance_deleted': 'Deleted attendance for {cls} on {date}',
  'activity.grade_added': 'Graded “{title}” for {name}: {score}%',
  'activity.grade_updated': 'Updated grade “{title}”',
  'activity.grade_deleted': 'Deleted grade “{title}”',
  'activity.lesson_added': 'Scheduled lesson {title}',
  'activity.lesson_updated': 'Updated lesson {title}',
  'activity.lesson_deleted': 'Removed lesson {title}',
};
