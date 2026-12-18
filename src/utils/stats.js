import { average, round } from './helpers';

export const emptyCounts = () => ({ present: 0, absent: 0, late: 0, excused: 0, total: 0 });

/** Attended = present + late. Percentage is over all marked entries. */
export const rateFromCounts = (c) => (c.total ? round(((c.present + c.late) / c.total) * 100, 1) : null);

export const countEntries = (entries) => {
  const c = emptyCounts();
  Object.values(entries).forEach((status) => {
    if (c[status] !== undefined) c[status]++;
    c.total++;
  });
  return c;
};

export const mergeCounts = (records, filter = () => true) => {
  const c = emptyCounts();
  records.filter(filter).forEach((r) => {
    const rc = countEntries(r.entries);
    Object.keys(c).forEach((k) => (c[k] += rc[k]));
  });
  return c;
};

export const studentAttendance = (attendance, studentId) => {
  const c = emptyCounts();
  const history = [];
  attendance.forEach((r) => {
    const status = r.entries[studentId];
    if (!status) return;
    c[status]++;
    c.total++;
    history.push({ date: r.date, status, classId: r.classId });
  });
  history.sort((a, b) => b.date.localeCompare(a.date));
  return { ...c, rate: rateFromCounts(c), history };
};

export const studentAverage = (grades, studentId) => {
  const scores = grades.filter((g) => g.studentId === studentId).map((g) => (g.score / (g.maxScore || 100)) * 100);
  return scores.length ? round(average(scores), 1) : null;
};

export const gradePercent = (g) => round((g.score / (g.maxScore || 100)) * 100, 1);
