// Logs every action with the time spent in the reducers.
export const logger = (storeApi) => (next) => (action) => {
  const start = performance.now();
  const result = next(action);
  const ms = (performance.now() - start).toFixed(2);
  console.groupCollapsed(`[redux] ${action.type} (${ms} ms)`);
  console.log('action', action);
  console.log('next state', storeApi.getState());
  console.groupEnd();
  return result;
};
