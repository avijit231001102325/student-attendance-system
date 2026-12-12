import { createAsyncThunk, createEntityAdapter, createSlice } from '@reduxjs/toolkit';
import { getStudents } from '../../api/mockApi';
import { normalizeStudent, validateStudent } from '../../utils/validation';

export const studentsAdapter = createEntityAdapter({
  sortComparer: (a, b) => a.id.localeCompare(b.id),
});

export const fetchStudents = createAsyncThunk('students/fetch', () => getStudents(), {
  // Fetch only once: never overwrite records the user has already edited.
  condition: (_, { getState }) => {
    const { loaded, status } = getState().students;
    return !loaded && status !== 'loading';
  },
});

const studentsSlice = createSlice({
  name: 'students',
  initialState: studentsAdapter.getInitialState({ status: 'idle', error: null, loaded: false }),
  reducers: {
    studentAdded(state, { payload }) {
      if (validateStudent(payload, Object.values(state.entities))) return;
      studentsAdapter.addOne(state, normalizeStudent(payload));
    },
    studentUpdated(state, { payload }) {
      // The ID is the primary key, so it cannot be changed by an edit.
      if (!state.entities[payload.id]) return;
      if (validateStudent(payload, Object.values(state.entities), payload.id)) return;
      studentsAdapter.setOne(state, normalizeStudent(payload));
    },
    studentDeleted: studentsAdapter.removeOne,
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchStudents.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchStudents.fulfilled, (state, { payload }) => {
        state.status = 'succeeded';
        state.loaded = true;
        studentsAdapter.upsertMany(state, payload);
      })
      .addCase(fetchStudents.rejected, (state, { error }) => {
        state.status = 'failed';
        state.error = error.message;
      });
  },
});

export const { studentAdded, studentUpdated, studentDeleted } = studentsSlice.actions;
export default studentsSlice.reducer;
