export const STORAGE_KEY = 'attendance-system-v1';

// Only data is persisted. Filters and loading/error flags start fresh.
export function serialize({ students, attendance, subjects, settings }) {
  return JSON.stringify({
    students: { ids: students.ids, entities: students.entities, loaded: students.loaded },
    attendance: { ids: attendance.ids, entities: attendance.entities },
    subjects,
    settings,
  });
}

export function loadState(storage = globalThis.localStorage) {
  try {
    const saved = JSON.parse(storage.getItem(STORAGE_KEY));
    if (!saved) return undefined;
    return {
      students: { ...saved.students, status: 'idle', error: null },
      attendance: { ...saved.attendance, saveStatus: 'idle', error: null },
      subjects: saved.subjects,
      settings: saved.settings,
    };
  } catch {
    return undefined; // Corrupt or unavailable storage: start clean.
  }
}

export function persist(store, storage = globalThis.localStorage) {
  let last;
  return store.subscribe(() => {
    const next = serialize(store.getState());
    if (next === last) return;
    last = next;
    try {
      storage.setItem(STORAGE_KEY, next);
    } catch (error) {
      console.warn('Could not save data in this browser', error);
    }
  });
}
