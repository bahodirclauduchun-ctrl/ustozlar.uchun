import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from './AuthContext';
import { db } from '../services/db';

const DataContext = createContext(null);

const EMPTY = { classes: [], students: [], attendanceRows: [], grades: [], lessons: [], activities: [] };

const byName = (a, b) => a.fullName.localeCompare(b.fullName);

/**
 * All teacher data lives in Supabase. Each action writes to the database first,
 * then updates local state with the saved row, and throws a readable error on failure.
 */
export function DataProvider({ children }) {
  const { user } = useAuth();
  const userId = user?.id;
  const [state, setState] = useState(EMPTY);
  const [status, setStatus] = useState('idle'); // idle | loading | ready | error
  const [error, setError] = useState('');
  const ref = useRef(state);
  ref.current = state;

  const load = useCallback(async () => {
    setStatus('loading');
    setError('');
    try {
      const data = await db.loadAll();
      setState({ ...data, attendanceRows: data.attendance });
      setStatus('ready');
    } catch (e) {
      setError(e.message);
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    setState(EMPTY);
    if (userId) load();
    else setStatus('idle');
  }, [userId, load]);

  const patch = (fn) => setState((s) => ({ ...s, ...fn(s) }));

  /** Activity feed entries are best-effort: a failure never blocks the real action. */
  const log = useCallback(async (type, action, params) => {
    try {
      const a = await db.activities.create(type, action, params);
      patch((s) => ({ activities: [a, ...s.activities].slice(0, 50) }));
    } catch (e) {
      console.warn('Activity not saved:', e.message);
    }
  }, []);

  const find = (list, id) => ref.current[list].find((x) => x.id === id);

  const actions = useMemo(
    () => ({
      reload: () => load(),

      // ---------- Students ----------
      async addStudent(student) {
        const saved = await db.students.create(student);
        patch((s) => ({ students: [...s.students, saved].sort(byName) }));
        log('student', 'student_added', { name: saved.fullName });
        return saved;
      },
      async updateStudent(id, changes) {
        const saved = await db.students.update(id, { ...find('students', id), ...changes });
        patch((s) => ({ students: s.students.map((x) => (x.id === id ? saved : x)).sort(byName) }));
        log('student', 'student_updated', { name: saved.fullName });
        return saved;
      },
      async deleteStudent(id) {
        const st = find('students', id);
        await db.students.remove(id);
        patch((s) => ({
          students: s.students.filter((x) => x.id !== id),
          grades: s.grades.filter((g) => g.studentId !== id),
          attendanceRows: s.attendanceRows.filter((r) => r.studentId !== id),
        }));
        log('student', 'student_deleted', { name: st?.fullName ?? '' });
      },

      // ---------- Classes ----------
      async addClass(cls) {
        const saved = await db.classes.create(cls);
        patch((s) => ({ classes: [...s.classes, saved] }));
        log('class', 'class_created', { name: saved.name });
        return saved;
      },
      async updateClass(id, changes) {
        const saved = await db.classes.update(id, { ...find('classes', id), ...changes });
        await db.lessons.syncClass(id, saved.name, saved.subject);
        patch((s) => ({
          classes: s.classes.map((c) => (c.id === id ? saved : c)),
          lessons: s.lessons.map((l) => (l.classId === id ? { ...l, title: saved.name, subject: saved.subject } : l)),
        }));
        log('class', 'class_updated', { name: saved.name });
        return saved;
      },
      async deleteClass(id) {
        const c = find('classes', id);
        await db.classes.remove(id);
        // Mirror the database cascade rules locally.
        patch((s) => ({
          classes: s.classes.filter((x) => x.id !== id),
          students: s.students.map((st) => (st.classId === id ? { ...st, classId: '' } : st)),
          grades: s.grades.map((g) => (g.classId === id ? { ...g, classId: '' } : g)),
          lessons: s.lessons.filter((l) => l.classId !== id),
          attendanceRows: s.attendanceRows.filter((r) => r.classId !== id),
        }));
        log('class', 'class_deleted', { name: c?.name ?? '' });
      },
      async assignStudents(classId, studentIds) {
        const saved = await db.students.assign(studentIds, classId);
        const byId = Object.fromEntries(saved.map((x) => [x.id, x]));
        patch((s) => ({ students: s.students.map((x) => byId[x.id] ?? x) }));
        log('student', 'students_assigned', { count: studentIds.length, cls: find('classes', classId)?.name ?? '' });
      },
      async removeFromClass(studentId) {
        const st = find('students', studentId);
        const cls = find('classes', st?.classId);
        const saved = await db.students.unassign(studentId);
        patch((s) => ({ students: s.students.map((x) => (x.id === studentId ? saved : x)) }));
        log('student', 'student_removed', { name: st?.fullName ?? '', cls: cls?.name ?? '' });
      },

      // ---------- Attendance ----------
      async saveAttendance(classId, date, entries) {
        const existed = ref.current.attendanceRows.some((r) => r.classId === classId && r.date === date);
        const rows = await db.attendance.save(classId, date, entries);
        patch((s) => ({ attendanceRows: [...s.attendanceRows.filter((r) => !(r.classId === classId && r.date === date)), ...rows] }));
        log('attendance', existed ? 'attendance_updated' : 'attendance_saved', { cls: find('classes', classId)?.name ?? '' });
      },
      async deleteAttendance(recordId) {
        const [classId, date] = recordId.split('|');
        await db.attendance.removeDay(classId, date);
        patch((s) => ({ attendanceRows: s.attendanceRows.filter((r) => !(r.classId === classId && r.date === date)) }));
        log('attendance', 'attendance_deleted', { cls: find('classes', classId)?.name ?? '', date });
      },

      // ---------- Grades ----------
      async addGrade(grade) {
        const saved = await db.grades.create(grade);
        patch((s) => ({ grades: [...s.grades, saved] }));
        const pct = Math.round((saved.score / saved.maxScore) * 100);
        log('grade', 'grade_added', { title: saved.title, name: find('students', saved.studentId)?.fullName ?? '', score: pct });
        return saved;
      },
      async updateGrade(id, changes) {
        const saved = await db.grades.update(id, { ...find('grades', id), ...changes });
        patch((s) => ({ grades: s.grades.map((g) => (g.id === id ? saved : g)) }));
        log('grade', 'grade_updated', { title: saved.title });
        return saved;
      },
      async deleteGrade(id) {
        const g = find('grades', id);
        await db.grades.remove(id);
        patch((s) => ({ grades: s.grades.filter((x) => x.id !== id) }));
        log('grade', 'grade_deleted', { title: g?.title ?? '' });
      },

      // ---------- Timetable ----------
      async addLesson(lesson) {
        const saved = await db.lessons.create(lesson);
        patch((s) => ({ lessons: [...s.lessons, saved] }));
        log('lesson', 'lesson_added', { title: saved.title });
        return saved;
      },
      async updateLesson(id, changes) {
        const saved = await db.lessons.update(id, { ...find('lessons', id), ...changes });
        patch((s) => ({ lessons: s.lessons.map((l) => (l.id === id ? saved : l)) }));
        log('lesson', 'lesson_updated', { title: saved.title });
        return saved;
      },
      async deleteLesson(id) {
        const l = find('lessons', id);
        await db.lessons.remove(id);
        patch((s) => ({ lessons: s.lessons.filter((x) => x.id !== id) }));
        log('lesson', 'lesson_deleted', { title: l?.title ?? '' });
      },
    }),
    [load, log]
  );

  /** Attendance rows grouped into one record per class per date. */
  const attendance = useMemo(() => {
    const groups = {};
    state.attendanceRows.forEach((r) => {
      const id = `${r.classId}|${r.date}`;
      const g = (groups[id] ??= { id, classId: r.classId, date: r.date, entries: {}, updatedAt: r.updatedAt });
      g.entries[r.studentId] = r.status;
      if (r.updatedAt > g.updatedAt) g.updatedAt = r.updatedAt;
    });
    return Object.values(groups);
  }, [state.attendanceRows]);

  const value = useMemo(
    () => ({
      classes: state.classes,
      students: state.students,
      attendance,
      grades: state.grades,
      lessons: state.lessons,
      activities: state.activities,
      status,
      loading: status === 'loading' || status === 'idle',
      error,
      ...actions,
    }),
    [state, attendance, status, error, actions]
  );

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export const useData = () => useContext(DataContext);
