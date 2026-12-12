import { createAsyncThunk, createEntityAdapter, createSlice } from '@reduxjs/toolkit';
import { postAttendance } from '../../api/mockApi';
import { STATUS_CODES } from '../../utils/constants';
import { studentDeleted } from '../students/studentsSlice';

// One record per student + subject + date. Using that as the ID makes a
// duplicate entry impossible.
export const recordId = ({ date, subjectId, studentId }) => `${date}|${subjectId}|${studentId}`;

export const attendanceAdapter = createEntityAdapter();

const isValid = (r) =>
  Boolean(r.date && r.subjectId && r.studentId) && STATUS_CODES.includes(r.status);
const withId = (r) => ({ ...r, id: recordId(r) });

export const saveAttendance = createAsyncThunk(
  'attendance/save',
  (records) => postAttendance(records),
);

const attendanceSlice = createSlice({
  name: 'attendance',
  initialState: attendanceAdapter.getInitialState({ saveStatus: 'idle', error: null }),
  reducers: {
    // Adds new entries only; an existing entry is left untouched.
    attendanceMarked(state, { payload }) {
      attendanceAdapter.addMany(state, payload.filter(isValid).map(withId));
    },
    // Changes the status of an existing entry.
    attendanceUpdated(state, { payload: { id, status } }) {
      if (STATUS_CODES.includes(status)) {
        attendanceAdapter.updateOne(state, { id, changes: { status } });
      }
    },
    attendanceDeleted: attendanceAdapter.removeOne,
    sampleAttendanceLoaded(state, { payload }) {
      attendanceAdapter.addMany(state, payload.filter(isValid).map(withId));
    },
    saveStatusReset(state) {
      if (state.saveStatus !== 'saving') {
        state.saveStatus = 'idle';
        state.error = null;
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(saveAttendance.pending, (state) => {
        state.saveStatus = 'saving';
        state.error = null;
      })
      .addCase(saveAttendance.fulfilled, (state, { payload }) => {
        state.saveStatus = 'succeeded';
        attendanceAdapter.upsertMany(state, payload.filter(isValid).map(withId));
      })
      .addCase(saveAttendance.rejected, (state, { error }) => {
        state.saveStatus = 'failed';
        state.error = error.message;
      })
      .addCase(studentDeleted, (state, { payload }) => {
        const ids = Object.values(state.entities)
          .filter((r) => r.studentId === payload)
          .map((r) => r.id);
        attendanceAdapter.removeMany(state, ids);
      });
  },
});

export const {
  attendanceMarked,
  attendanceUpdated,
  attendanceDeleted,
  sampleAttendanceLoaded,
  saveStatusReset,
} = attendanceSlice.actions;
export default attendanceSlice.reducer;
