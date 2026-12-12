export const STATUSES = [
  { code: 'P', label: 'Present', countsAsAttended: true },
  { code: 'A', label: 'Absent', countsAsAttended: false },
  { code: 'L', label: 'Late', countsAsAttended: true },
  { code: 'PL', label: 'Internship placed', countsAsAttended: true },
  { code: 'E', label: 'Official engagement', countsAsAttended: true },
];

export const STATUS_CODES = STATUSES.map((s) => s.code);
export const DEPARTMENTS = ['CSE', 'ECE', 'EEE', 'MECH', 'CIVIL'];
export const SEMESTERS = [1, 2, 3, 4, 5, 6, 7, 8];
export const SECTIONS = ['A', 'B', 'C', 'D'];
export const DEFAULT_THRESHOLD = 45;
