import { STATUSES, STATUS_CODES } from './constants';

const ATTENDED = STATUSES.filter((s) => s.countsAsAttended).map((s) => s.code);

export function summarize(records) {
  const counts = Object.fromEntries(STATUS_CODES.map((code) => [code, 0]));
  for (const record of records) counts[record.status] += 1;
  const total = records.length;
  const attended = ATTENDED.reduce((sum, code) => sum + counts[code], 0);
  // null (not 0) when there are no classes, so such students are not flagged.
  const percentage = total ? Math.round((attended / total) * 1000) / 10 : null;
  return { ...counts, total, attended, percentage };
}

export function groupSummaries(records, keyOf) {
  const groups = new Map();
  for (const record of records) {
    const key = keyOf(record);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(record);
  }
  return [...groups]
    .map(([key, list]) => ({ key, ...summarize(list) }))
    .sort((a, b) => String(a.key).localeCompare(String(b.key)));
}

export function filterRecords(records, { studentId, subjectId, semester, section, from, to }) {
  return records.filter(
    (r) =>
      (!studentId || r.studentId === studentId) &&
      (!subjectId || r.subjectId === subjectId) &&
      (!semester || r.semester === Number(semester)) &&
      (!section || r.section === section) &&
      (!from || r.date >= from) &&
      (!to || r.date <= to),
  );
}

export const isBelowThreshold = (percentage, threshold) =>
  percentage !== null && percentage < threshold;
