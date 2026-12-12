// Stand-in for a real backend. Replace these two functions to use a server.
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function getStudents() {
  const response = await fetch('/students.json');
  if (!response.ok) throw new Error(`Could not load students (HTTP ${response.status})`);
  return response.json();
}

export async function postAttendance(records) {
  await delay(400);
  // Switch the browser to "Offline" in DevTools to see the failure state.
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    throw new Error('You are offline. Attendance was not saved.');
  }
  return records;
}
