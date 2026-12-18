import { CheckCircle2, XCircle, Clock, ShieldCheck } from 'lucide-react';

export const ATTENDANCE_STATUSES = {
  present: {
    label: 'Present',
    icon: CheckCircle2,
    color: '#10b981',
    chip: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-400/20',
    active: 'bg-emerald-500 text-white ring-emerald-500 shadow-[0_4px_12px_-2px_rgba(16,185,129,.5)]',
  },
  absent: {
    label: 'Absent',
    icon: XCircle,
    color: '#f43f5e',
    chip: 'bg-rose-50 text-rose-700 ring-rose-600/20 dark:bg-rose-500/10 dark:text-rose-300 dark:ring-rose-400/20',
    active: 'bg-rose-500 text-white ring-rose-500 shadow-[0_4px_12px_-2px_rgba(244,63,94,.5)]',
  },
  late: {
    label: 'Late',
    icon: Clock,
    color: '#f59e0b',
    chip: 'bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-400/20',
    active: 'bg-amber-500 text-white ring-amber-500 shadow-[0_4px_12px_-2px_rgba(245,158,11,.5)]',
  },
  excused: {
    label: 'Excused',
    icon: ShieldCheck,
    color: '#3b82f6',
    chip: 'bg-blue-50 text-blue-700 ring-blue-600/20 dark:bg-blue-500/10 dark:text-blue-300 dark:ring-blue-400/20',
    active: 'bg-blue-500 text-white ring-blue-500 shadow-[0_4px_12px_-2px_rgba(59,130,246,.5)]',
  },
};

export const STUDENT_STATUSES = {
  active: { label: 'Active', tone: 'emerald' },
  inactive: { label: 'Inactive', tone: 'slate' },
  suspended: { label: 'Suspended', tone: 'rose' },
  graduated: { label: 'Graduated', tone: 'blue' },
};

export const CLASS_STATUSES = {
  active: { label: 'Active', tone: 'emerald' },
  upcoming: { label: 'Upcoming', tone: 'blue' },
  completed: { label: 'Completed', tone: 'slate' },
};

export const GRADE_TYPES = ['Exam', 'Quiz', 'Assignment', 'Project', 'Homework'];

/** Subject → palette. Each subject keeps the same color everywhere. */
export const SUBJECT_COLORS = [
  { key: 'indigo', bg: 'bg-indigo-50 dark:bg-indigo-500/10', border: 'border-indigo-500', text: 'text-indigo-700 dark:text-indigo-300', dot: 'bg-indigo-500', grad: 'from-indigo-500 to-violet-500', hex: '#6366f1' },
  { key: 'sky', bg: 'bg-sky-50 dark:bg-sky-500/10', border: 'border-sky-500', text: 'text-sky-700 dark:text-sky-300', dot: 'bg-sky-500', grad: 'from-sky-500 to-blue-500', hex: '#0ea5e9' },
  { key: 'emerald', bg: 'bg-emerald-50 dark:bg-emerald-500/10', border: 'border-emerald-500', text: 'text-emerald-700 dark:text-emerald-300', dot: 'bg-emerald-500', grad: 'from-emerald-500 to-teal-500', hex: '#10b981' },
  { key: 'amber', bg: 'bg-amber-50 dark:bg-amber-500/10', border: 'border-amber-500', text: 'text-amber-700 dark:text-amber-300', dot: 'bg-amber-500', grad: 'from-amber-500 to-orange-500', hex: '#f59e0b' },
  { key: 'rose', bg: 'bg-rose-50 dark:bg-rose-500/10', border: 'border-rose-500', text: 'text-rose-700 dark:text-rose-300', dot: 'bg-rose-500', grad: 'from-rose-500 to-pink-500', hex: '#f43f5e' },
  { key: 'violet', bg: 'bg-violet-50 dark:bg-violet-500/10', border: 'border-violet-500', text: 'text-violet-700 dark:text-violet-300', dot: 'bg-violet-500', grad: 'from-violet-500 to-fuchsia-500', hex: '#8b5cf6' },
  { key: 'teal', bg: 'bg-teal-50 dark:bg-teal-500/10', border: 'border-teal-500', text: 'text-teal-700 dark:text-teal-300', dot: 'bg-teal-500', grad: 'from-teal-500 to-cyan-500', hex: '#14b8a6' },
];

export const colorByKey = (key) => SUBJECT_COLORS.find((c) => c.key === key) ?? SUBJECT_COLORS[0];

export const AVATAR_GRADIENTS = [
  'from-indigo-500 to-violet-500',
  'from-sky-500 to-blue-600',
  'from-emerald-500 to-teal-600',
  'from-amber-500 to-orange-600',
  'from-rose-500 to-pink-600',
  'from-fuchsia-500 to-purple-600',
  'from-cyan-500 to-sky-600',
];

