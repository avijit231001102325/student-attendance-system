import { createSlice } from '@reduxjs/toolkit';
import { DEFAULT_THRESHOLD } from '../../utils/constants';

const settingsSlice = createSlice({
  name: 'settings',
  initialState: { threshold: DEFAULT_THRESHOLD },
  reducers: {
    thresholdChanged(state, { payload }) {
      const value = Number(payload);
      if (Number.isFinite(value)) state.threshold = Math.min(100, Math.max(0, value));
    },
  },
});

export const { thresholdChanged } = settingsSlice.actions;
export default settingsSlice.reducer;
