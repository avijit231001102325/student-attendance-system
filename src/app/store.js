import { combineReducers, configureStore } from '@reduxjs/toolkit';
import students from '../features/students/studentsSlice';
import attendance from '../features/attendance/attendanceSlice';
import filters from '../features/filters/filtersSlice';
import subjects from '../features/subjects/subjectsSlice';
import settings from '../features/settings/settingsSlice';
import { logger } from './logger';

const rootReducer = combineReducers({ students, attendance, filters, subjects, settings });

export function setupStore(preloadedState, { log = false } = {}) {
  return configureStore({
    reducer: rootReducer,
    preloadedState,
    middleware: (getDefaultMiddleware) =>
      log ? getDefaultMiddleware().concat(logger) : getDefaultMiddleware(),
  });
}
