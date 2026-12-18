import { supabase } from './supabase';

/* ------------------------------------------------------------------ */
/* Error handling                                                      */
/* ------------------------------------------------------------------ */

const friendly = (error) => {
  const msg = error?.message ?? 'Something went wrong';
  if (error?.code === '23505') {
    if (/students/i.test(msg)) return 'Another student already uses this email';
    if (/classes/i.test(msg)) return 'You already have a class with this name';
    return 'This record already exists';
  }
  if (error?.code === 'PGRST205' || /schema cache/i.test(msg)) return 'A database table is missing. Run the SQL files in supabase/migrations in the Supabase SQL Editor.';
  if (/permission denied for table/i.test(msg)) return 'Database access is not granted. Run the SQL files in supabase/migrations in the Supabase SQL Editor.';
  if (error?.code === '42501' || /row-level security/i.test(msg)) return 'Permission denied by security policy. Please sign in again.';
  if (error?.code === '23514') return 'Some values are not valid. Please check the form.';
  if (/failed to fetch|network/i.test(msg)) return 'Cannot reach the server. Check your internet connection.';
  return msg;
};

const run = async (query) => {
  const { data, error } = await query;
  if (error) throw new Error(friendly(error));
  return data;
};

/** Fetch every row, 1000 at a time (Supabase caps a single response). */
const fetchAll = async (build) => {
  const PAGE = 1000;
  const out = [];
  for (let from = 0; ; from += PAGE) {
    const rows = await run(build().range(from, from + PAGE - 1));
    out.push(...rows);
    if (rows.length < PAGE) return out;
  }
};

const nul = (v) => (v === '' || v === undefined ? null : v);
const str = (v) => (v ?? '').toString().trim();

/* ------------------------------------------------------------------ */
/* Row ↔ app object mappers                                            */
/* ------------------------------------------------------------------ */

const map = {
  class: {
    from: (r) => ({ id: r.id, name: r.name, subject: r.subject, description: r.description ?? '', schedule: r.schedule ?? '', room: r.room ?? '', status: r.status, color: r.color, createdAt: r.created_at }),
    to: (c) => ({ name: str(c.name), subject: str(c.subject), description: str(c.description), schedule: str(c.schedule), room: str(c.room), status: c.status ?? 'active', color: c.color ?? 'indigo' }),
  },
  student: {
    from: (r) => ({
      id: r.id, classId: r.class_id ?? '', fullName: r.full_name, email: r.email, phone: r.phone ?? '', enrollmentDate: r.enrollment_date,
      status: r.status, photo: r.photo, dateOfBirth: r.date_of_birth ?? '', guardian: r.guardian ?? '', address: r.address ?? '', notes: r.notes ?? '', createdAt: r.created_at,
    }),
    to: (s) => ({
      class_id: nul(s.classId), full_name: str(s.fullName), email: str(s.email).toLowerCase(), phone: str(s.phone), enrollment_date: s.enrollmentDate,
      status: s.status ?? 'active', photo: s.photo ?? null, date_of_birth: nul(s.dateOfBirth), guardian: str(s.guardian), address: str(s.address), notes: str(s.notes),
    }),
  },
  attendance: {
    from: (r) => ({ id: r.id, classId: r.class_id, studentId: r.student_id, date: r.date, status: r.status, updatedAt: r.updated_at }),
  },
  grade: {
    from: (r) => ({
      id: r.id, studentId: r.student_id, classId: r.class_id ?? '', subject: r.subject, title: r.title, type: r.type,
      score: Number(r.score), maxScore: Number(r.max_score), date: r.date, comment: r.comment ?? '', createdAt: r.created_at,
    }),
    to: (g) => ({
      student_id: g.studentId, class_id: nul(g.classId), subject: str(g.subject), title: str(g.title), type: g.type ?? 'Assignment',
      score: Number(g.score), max_score: Number(g.maxScore) || 100, date: g.date, comment: str(g.comment),
    }),
  },
  lesson: {
    from: (r) => ({ id: r.id, classId: r.class_id, subject: r.subject, title: r.title, day: r.day, start: r.start_time, end: r.end_time, location: r.location ?? '', notes: r.notes ?? '' }),
    to: (l) => ({ class_id: l.classId, subject: str(l.subject), title: str(l.title), day: Number(l.day), start_time: l.start, end_time: l.end, location: str(l.location), notes: str(l.notes) }),
  },
  activity: {
    from: (r) => ({ id: r.id, type: r.type, action: r.action, params: r.params ?? {}, at: r.created_at }),
  },
  profile: {
    from: (r) => ({ fullName: r.full_name, phone: r.phone, subject: r.subject, school: r.school, bio: r.bio, avatar: r.avatar, preferences: r.preferences ?? {} }),
    to: (p) => {
      const row = {};
      if (p.fullName !== undefined) row.full_name = str(p.fullName);
      if (p.phone !== undefined) row.phone = str(p.phone);
      if (p.subject !== undefined) row.subject = str(p.subject);
      if (p.school !== undefined) row.school = str(p.school);
      if (p.bio !== undefined) row.bio = str(p.bio);
      if (p.avatar !== undefined) row.avatar = p.avatar;
      if (p.preferences !== undefined) row.preferences = p.preferences;
      return row;
    },
  },
};

/** Generic CRUD helpers for a table + mapper. */
const crud = (table, m) => ({
  async create(obj) {
    return m.from(await run(supabase.from(table).insert(m.to(obj)).select().single()));
  },
  async update(id, obj) {
    return m.from(await run(supabase.from(table).update(m.to(obj)).eq('id', id).select().single()));
  },
  async remove(id) {
    await run(supabase.from(table).delete().eq('id', id));
  },
});

/* ------------------------------------------------------------------ */
/* Public API                                                          */
/* ------------------------------------------------------------------ */

export const db = {
  /** Everything the dashboard needs for the signed-in teacher (RLS scopes the rows). */
  async loadAll() {
    const [classes, students, attendance, grades, lessons, activities] = await Promise.all([
      fetchAll(() => supabase.from('classes').select('*').order('created_at').order('id')),
      fetchAll(() => supabase.from('students').select('*').order('full_name').order('id')),
      fetchAll(() => supabase.from('attendance').select('*').order('date').order('id')),
      fetchAll(() => supabase.from('grades').select('*').order('date').order('id')),
      fetchAll(() => supabase.from('lessons').select('*').order('day').order('start_time').order('id')),
      run(supabase.from('activities').select('*').order('created_at', { ascending: false }).limit(50)),
    ]);
    return {
      classes: classes.map(map.class.from),
      students: students.map(map.student.from),
      attendance: attendance.map(map.attendance.from),
      grades: grades.map(map.grade.from),
      lessons: lessons.map(map.lesson.from),
      activities: activities.map(map.activity.from),
    };
  },

  classes: crud('classes', map.class),

  students: {
    ...crud('students', map.student),
    async assign(studentIds, classId) {
      const rows = await run(supabase.from('students').update({ class_id: classId }).in('id', studentIds).select());
      return rows.map(map.student.from);
    },
    async unassign(studentId) {
      return map.student.from(await run(supabase.from('students').update({ class_id: null }).eq('id', studentId).select().single()));
    },
  },

  attendance: {
    /** Replace the marks for one class on one date with `entries` ({ studentId: status }). */
    async save(classId, date, entries) {
      const ids = Object.keys(entries);
      let del = supabase.from('attendance').delete().eq('class_id', classId).eq('date', date);
      if (ids.length) del = del.not('student_id', 'in', `(${ids.join(',')})`);
      await run(del);
      if (!ids.length) return [];
      const rows = ids.map((studentId) => ({ class_id: classId, student_id: studentId, date, status: entries[studentId] }));
      const saved = await run(supabase.from('attendance').upsert(rows, { onConflict: 'student_id,class_id,date' }).select());
      return saved.map(map.attendance.from);
    },
    async removeDay(classId, date) {
      await run(supabase.from('attendance').delete().eq('class_id', classId).eq('date', date));
    },
  },

  grades: crud('grades', map.grade),
  lessons: {
    ...crud('lessons', map.lesson),
    /** Keep lesson titles in step with a renamed class. */
    async syncClass(classId, title, subject) {
      await run(supabase.from('lessons').update({ title, subject }).eq('class_id', classId));
    },
  },

  activities: {
    async create(type, action, params = {}) {
      return map.activity.from(await run(supabase.from('activities').insert({ type, action, params }).select().single()));
    },
  },

  profiles: {
    async get(userId) {
      const row = await run(supabase.from('profiles').select('*').eq('id', userId).maybeSingle());
      return row ? map.profile.from(row) : null;
    },
    async upsert(userId, profile) {
      const row = await run(supabase.from('profiles').upsert({ id: userId, ...map.profile.to(profile) }).select().single());
      return map.profile.from(row);
    },
  },
};
