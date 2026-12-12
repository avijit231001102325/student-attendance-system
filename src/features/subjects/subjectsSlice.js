import { createSlice } from '@reduxjs/toolkit';

export const initialSubjects = [
  { id: 'CS501', name: 'Database Management Systems', department: 'CSE', semester: 5 },
  { id: 'CS502', name: 'Operating Systems', department: 'CSE', semester: 5 },
  { id: 'CS503', name: 'Web Technologies', department: 'CSE', semester: 5 },
  { id: 'EC301', name: 'Digital Electronics', department: 'ECE', semester: 3 },
  { id: 'EC302', name: 'Signals and Systems', department: 'ECE', semester: 3 },
];

const subjectsSlice = createSlice({
  name: 'subjects',
  initialState: initialSubjects,
  reducers: {
    subjectAdded(state, { payload }) {
      const id = payload.id.trim().toUpperCase();
      const name = payload.name.trim();
      if (!id || !name || state.some((s) => s.id === id)) return;
      state.push({ id, name, department: payload.department, semester: Number(payload.semester) });
    },
    subjectDeleted(state, { payload }) {
      return state.filter((s) => s.id !== payload);
    },
  },
});

export const { subjectAdded, subjectDeleted } = subjectsSlice.actions;
export default subjectsSlice.reducer;
