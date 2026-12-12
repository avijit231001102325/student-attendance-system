import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import Dashboard from './components/Dashboard';
import Students from './components/Students';
import Subjects from './components/Subjects';
import MarkAttendance from './components/MarkAttendance';
import Reports from './components/Reports';
import { fetchStudents } from './features/students/studentsSlice';

const TABS = {
  Dashboard,
  Students,
  Subjects,
  'Mark Attendance': MarkAttendance,
  Reports,
};

export default function App() {
  const [tab, setTab] = useState('Dashboard');
  const { status, error } = useSelector((state) => state.students);
  const dispatch = useDispatch();
  const Page = TABS[tab];

  return (
    <>
      <header>
        <h1>Student Attendance Management System</h1>
        <nav>
          {Object.keys(TABS).map((name) => (
            <button key={name} className={name === tab ? 'active' : ''} onClick={() => setTab(name)}>
              {name}
            </button>
          ))}
        </nav>
      </header>
      <main>
        {status === 'loading' && <p className="notice">Loading students…</p>}
        {status === 'failed' && (
          <p className="notice error">
            {error} <button onClick={() => dispatch(fetchStudents())}>Retry</button>
          </p>
        )}
        <Page />
      </main>
    </>
  );
}
