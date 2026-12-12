import { createSlice } from '@reduxjs/toolkit';

export const emptyStudentFilters = { search: '', department: '', semester: '', section: '' };
export const emptyReportFilters = {
  studentId: '', subjectId: '', semester: '', section: '', from: '', to: '',
};

const filtersSlice = createSlice({
  name: 'filters',
  initialState: { students: emptyStudentFilters, report: emptyReportFilters },
  reducers: {
    studentFiltersChanged(state, { payload }) {
      Object.assign(state.students, payload);
    },
    reportFiltersChanged(state, { payload }) {
      Object.assign(state.report, payload);
    },
    studentFiltersCleared(state) {
      state.students = emptyStudentFilters;
    },
    reportFiltersCleared(state) {
      state.report = emptyReportFilters;
    },
  },
});

export const {
  studentFiltersChanged,
  reportFiltersChanged,
  studentFiltersCleared,
  reportFiltersCleared,
} = filtersSlice.actions;
export default filtersSlice.reducer;
