import { useMemo } from 'react';
import { useData } from '../context/DataContext';
import { mergeCounts, rateFromCounts, gradePercent } from '../utils/stats';
import { average, round } from '../utils/helpers';

/** Per-class roster, attendance rate and average grade. */
export default function useClassStats() {
  const { classes, students, attendance, grades } = useData();
  return useMemo(() => {
    const out = {};
    classes.forEach((c) => {
      const roster = students.filter((s) => s.classId === c.id);
      const ids = new Set(roster.map((s) => s.id));
      const g = grades.filter((x) => x.classId === c.id && ids.has(x.studentId));
      out[c.id] = {
        roster,
        attendanceRate: rateFromCounts(mergeCounts(attendance, (a) => a.classId === c.id)),
        average: g.length ? round(average(g.map(gradePercent)), 1) : null,
        sessions: attendance.filter((a) => a.classId === c.id).length,
      };
    });
    return out;
  }, [classes, students, attendance, grades]);
}
