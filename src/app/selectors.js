import { createSelector } from '@reduxjs/toolkit';
import { studentsAdapter } from '../features/students/studentsSlice';
import { attendanceAdapter } from '../features/attendance/attendanceSlice';
import { filterRecords, groupSummaries, isBelowThreshold, summarize } from '../utils/calculations';

export const { selectAll: selectStudents, selectEntities: selectStudentEntities } =
  studentsAdapter.getSelectors((state) => state.students);
export const { selectAll: selectRecords, selectEntities: selectRecordEntities } =
  attendanceAdapter.getSelectors((state) => state.attendance);

export const selectSubjects = (state) => state.subjects;
export const selectThreshold = (state) => state.settings.threshold;
export const selectStudentFilters = (state) => state.filters.students;
export const selectReportFilters = (state) => state.filters.report;

export const selectFilteredStudents = createSelector(
  [selectStudents, selectStudentFilters],
  (students, { search, department, semester, section }) => {
    const query = search.trim().toLowerCase();
    return students.filter(
      (s) =>
        (!query || s.id.toLowerCase().includes(query) || s.name.toLowerCase().includes(query)) &&
        (!department || s.department === department) &&
        (!semester || s.semester === Number(semester)) &&
        (!section || s.section === section),
    );
  },
);

// Students registered for a class: same department and semester as the
// subject, in the chosen section.
export const selectClassStudents = createSelector(
  [selectStudents, selectSubjects, (_, subjectId) => subjectId, (_, __, section) => section],
  (students, subjects, subjectId, section) => {
    const subject = subjects.find((s) => s.id === subjectId);
    if (!subject) return [];
    return students.filter(
      (s) =>
        s.department === subject.department &&
        s.semester === subject.semester &&
        s.section === section,
    );
  },
);

export const selectOverallSummary = createSelector([selectRecords], summarize);

export const selectStudentSummaries = createSelector(
  [selectStudents, selectRecords],
  (students, records) => {
    const byId = new Map(groupSummaries(records, (r) => r.studentId).map((g) => [g.key, g]));
    return students.map((s) => ({ ...s, ...(byId.get(s.id) ?? summarize([])) }));
  },
);

export const selectLowAttendance = createSelector(
  [selectStudentSummaries, selectThreshold],
  (summaries, threshold) =>
    summaries
      .filter((s) => isBelowThreshold(s.percentage, threshold))
      .sort((a, b) => a.percentage - b.percentage),
);

export const selectReportRecords = createSelector(
  [selectRecords, selectReportFilters],
  (records, filters) =>
    filterRecords(records, filters).sort(
      (a, b) => b.date.localeCompare(a.date) || a.id.localeCompare(b.id),
    ),
);

export const selectReportSummary = createSelector([selectReportRecords], summarize);

export const selectReportByStudent = createSelector(
  [selectReportRecords, selectStudentEntities],
  (records, students) =>
    groupSummaries(records, (r) => r.studentId).map((g) => ({
      ...g,
      label: `${g.key} ${students[g.key]?.name ?? ''}`.trim(),
    })),
);

export const selectReportBySubject = createSelector(
  [selectReportRecords, selectSubjects],
  (records, subjects) =>
    groupSummaries(records, (r) => r.subjectId).map((g) => ({
      ...g,
      label: `${g.key} ${subjects.find((s) => s.id === g.key)?.name ?? ''}`.trim(),
    })),
);

export const selectReportByDate = createSelector([selectReportRecords], (records) =>
  groupSummaries(records, (r) => r.date).map((g) => ({ ...g, label: g.key })),
);

export const selectReportByMonth = createSelector([selectReportRecords], (records) =>
  groupSummaries(records, (r) => r.date.slice(0, 7)).map((g) => ({ ...g, label: g.key })),
);
