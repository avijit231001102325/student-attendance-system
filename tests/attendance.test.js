import { describe, expect, it, vi } from 'vitest';
import { setupStore } from '../src/app/store';
import { loadState, serialize } from '../src/app/persistence';
import {
  selectClassStudents, selectFilteredStudents, selectLowAttendance,
  selectReportRecords, selectStudentSummaries,
} from '../src/app/selectors';
import {
  fetchStudents, studentAdded, studentDeleted, studentUpdated,
} from '../src/features/students/studentsSlice';
import {
  attendanceMarked, attendanceUpdated, recordId, saveAttendance,
} from '../src/features/attendance/attendanceSlice';
import { reportFiltersChanged, studentFiltersChanged } from '../src/features/filters/filtersSlice';
import { thresholdChanged } from '../src/features/settings/settingsSlice';
import { summarize } from '../src/utils/calculations';
import { toCSV } from '../src/utils/csv';
import { monthRange } from '../src/utils/date';

const asha = { id: 'CSE001', name: 'Asha', department: 'CSE', semester: 5, section: 'A', email: 'asha@x.edu' };
const ravi = { id: 'CSE002', name: 'Ravi', department: 'CSE', semester: 5, section: 'B', email: 'ravi@x.edu' };
const entry = (studentId, date, status) => ({
  studentId, date, status, subjectId: 'CS501', semester: 5, section: 'A',
});

function storeWithStudents() {
  const store = setupStore();
  store.dispatch(studentAdded(asha));
  store.dispatch(studentAdded(ravi));
  return store;
}

describe('student reducers', () => {
  it('adds, edits and deletes a student', () => {
    const store = storeWithStudents();
    store.dispatch(studentUpdated({ ...asha, name: 'Asha K' }));
    expect(store.getState().students.entities.CSE001.name).toBe('Asha K');
    store.dispatch(studentDeleted('CSE001'));
    expect(store.getState().students.ids).toEqual(['CSE002']);
  });

  it('rejects a duplicate ID or email', () => {
    const store = storeWithStudents();
    store.dispatch(studentAdded({ ...asha, id: 'cse001', email: 'new@x.edu' }));
    store.dispatch(studentAdded({ ...asha, id: 'CSE009' }));
    expect(store.getState().students.ids).toHaveLength(2);
  });

  it("removes a deleted student's attendance", () => {
    const store = storeWithStudents();
    store.dispatch(attendanceMarked([entry('CSE001', '2026-12-01', 'P'), entry('CSE002', '2026-12-01', 'A')]));
    store.dispatch(studentDeleted('CSE001'));
    expect(store.getState().attendance.ids).toEqual(['2026-12-01|CS501|CSE002']);
  });
});

describe('attendance reducers', () => {
  it('never duplicates a student + subject + date entry', () => {
    const store = storeWithStudents();
    store.dispatch(attendanceMarked([entry('CSE001', '2026-12-01', 'P')]));
    store.dispatch(attendanceMarked([entry('CSE001', '2026-12-01', 'A')]));
    const id = recordId(entry('CSE001', '2026-12-01'));
    expect(store.getState().attendance.ids).toEqual([id]);
    expect(store.getState().attendance.entities[id].status).toBe('P');
    store.dispatch(attendanceUpdated({ id, status: 'L' }));
    expect(store.getState().attendance.entities[id].status).toBe('L');
  });

  it('ignores an unknown status', () => {
    const store = storeWithStudents();
    store.dispatch(attendanceMarked([entry('CSE001', '2026-12-01', 'X')]));
    expect(store.getState().attendance.ids).toHaveLength(0);
  });
});

describe('async thunks', () => {
  it('saves and later updates through the API', async () => {
    const store = storeWithStudents();
    const first = store.dispatch(saveAttendance([entry('CSE001', '2026-12-01', 'A')]));
    expect(store.getState().attendance.saveStatus).toBe('saving');
    await first;
    await store.dispatch(saveAttendance([entry('CSE001', '2026-12-01', 'P')]));
    const { attendance } = store.getState();
    expect(attendance.saveStatus).toBe('succeeded');
    expect(attendance.ids).toHaveLength(1);
    expect(attendance.entities[attendance.ids[0]].status).toBe('P');
  });

  it('records a failed save', async () => {
    vi.stubGlobal('navigator', { onLine: false });
    const store = storeWithStudents();
    await store.dispatch(saveAttendance([entry('CSE001', '2026-12-01', 'P')]));
    expect(store.getState().attendance.saveStatus).toBe('failed');
    expect(store.getState().attendance.error).toMatch(/offline/);
    expect(store.getState().attendance.ids).toHaveLength(0);
    vi.unstubAllGlobals();
  });

  it('handles fetch success and failure', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 500 }));
    const store = setupStore();
    await store.dispatch(fetchStudents());
    expect(store.getState().students.status).toBe('failed');
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => [asha] }));
    await store.dispatch(fetchStudents());
    expect(store.getState().students.status).toBe('succeeded');
    expect(store.getState().students.ids).toEqual(['CSE001']);
    vi.unstubAllGlobals();
  });
});

describe('calculations and selectors', () => {
  it('counts every status and computes the percentage', () => {
    const result = summarize(['P', 'A', 'L', 'PL', 'E', 'A'].map((status) => ({ status })));
    expect(result).toMatchObject({ P: 1, A: 2, L: 1, PL: 1, E: 1, total: 6, attended: 4, percentage: 66.7 });
    expect(summarize([]).percentage).toBeNull();
  });

  it('flags students below the configurable threshold', () => {
    const store = storeWithStudents();
    store.dispatch(attendanceMarked([entry('CSE001', '2026-12-01', 'P'), entry('CSE001', '2026-12-02', 'A')]));
    expect(selectLowAttendance(store.getState())).toEqual([]); // 50% >= 45%; Ravi has no classes
    store.dispatch(thresholdChanged(60));
    expect(selectLowAttendance(store.getState()).map((s) => s.id)).toEqual(['CSE001']);
  });

  it('searches students and lists a class', () => {
    const store = storeWithStudents();
    store.dispatch(studentFiltersChanged({ search: 'rav' }));
    expect(selectFilteredStudents(store.getState()).map((s) => s.id)).toEqual(['CSE002']);
    expect(selectClassStudents(store.getState(), 'CS501', 'A').map((s) => s.id)).toEqual(['CSE001']);
  });

  it('filters reports by date range', () => {
    const store = storeWithStudents();
    store.dispatch(attendanceMarked([entry('CSE001', '2026-11-30', 'P'), entry('CSE001', '2026-12-01', 'A')]));
    store.dispatch(reportFiltersChanged(monthRange('2026-12')));
    expect(selectReportRecords(store.getState()).map((r) => r.date)).toEqual(['2026-12-01']);
  });

  it('memoizes report calculations', () => {
    const store = storeWithStudents();
    const first = selectStudentSummaries(store.getState());
    store.dispatch(thresholdChanged(70)); // unrelated to the summaries
    expect(selectStudentSummaries(store.getState())).toBe(first);
  });
});

describe('persistence and CSV', () => {
  it('restores saved data and drops temporary state', () => {
    const store = storeWithStudents();
    store.dispatch(studentFiltersChanged({ search: 'x' }));
    const json = serialize(store.getState());
    const restored = setupStore(loadState({ getItem: () => json })).getState();
    expect(restored.students.ids).toEqual(['CSE001', 'CSE002']);
    expect(restored.filters.students.search).toBe('');
    expect(loadState({ getItem: () => '{broken' })).toBeUndefined();
  });

  it('escapes CSV values', () => {
    const csv = toCSV([{ key: 'name', label: 'Name' }], [{ name: 'Das, "R"' }, { name: '=1+1' }]);
    expect(csv).toBe('Name\r\n"Das, ""R"""\r\n\'=1+1');
  });
});
