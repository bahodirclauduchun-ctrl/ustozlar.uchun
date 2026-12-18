import { useMemo } from 'react';
import { useData } from '../context/DataContext';

/** Fast id → record maps plus per-class student counts. */
export default function useLookups() {
  const { classes, students } = useData();
  return useMemo(() => {
    const classById = Object.fromEntries(classes.map((c) => [c.id, c]));
    const studentById = Object.fromEntries(students.map((s) => [s.id, s]));
    const classSize = {};
    students.forEach((s) => {
      if (s.classId) classSize[s.classId] = (classSize[s.classId] ?? 0) + 1;
    });
    return { classById, studentById, classSize };
  }, [classes, students]);
}
