# Student Attendance Management System (Assignment 13)

React + Redux Toolkit + Recharts, built with Vite.

## Run
Needs Node.js 22.12 or newer.

    npm install
    npm run dev      # open the URL it prints (usually http://localhost:5173)
    npm test         # unit tests
    npm run build    # production build in dist/

On first run, 12 sample students are loaded. Click **Load sample attendance**
on the Dashboard to get demo records for charts and reports.

## Where each topic is used
| Topic | File |
|---|---|
| configureStore() | src/app/store.js |
| createSlice(), multiple slices | src/features/*/*Slice.js (students, attendance, filters, subjects, settings) |
| Reducers and actions | studentsSlice.js, attendanceSlice.js |
| useDispatch() / useSelector() | src/components/*.jsx |
| Derived state | src/utils/calculations.js |
| Memoized selectors | src/app/selectors.js (createSelector) |
| createAsyncThunk() | fetchStudents, saveAttendance |
| extraReducers | loading / success / failure in both slices; cascade delete |
| Middleware | src/app/logger.js (browser console, dev mode) |
| State persistence | src/app/persistence.js (localStorage) |
| Testing | tests/attendance.test.js (Vitest) |

## Rules and assumptions
- Statuses: P Present, A Absent, L Late, PL Internship placed, E Official engagement.
  L was added because the assignment asks for a count of late students.
- Attendance % = (P + L + PL + E) / total entries. To change this, edit
  `countsAsAttended` in src/utils/constants.js.
- Low-attendance threshold defaults to 45% and is editable on the Dashboard.
- A class is the students whose department and semester match the subject,
  in the chosen section.
- One entry per student + subject + date; saving again updates it.
- The "API" is simulated (src/api/mockApi.js): students are fetched from
  public/students.json, and data is kept in the browser's localStorage.
  To see a failed save, set DevTools > Network to Offline and save.
