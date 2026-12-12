import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  selectLowAttendance,
  selectRecords,
  selectStudents,
  selectSubjects,
  selectThreshold,
} from '../app/selectors';
import { thresholdChanged } from '../features/settings/settingsSlice';
import { sampleAttendanceLoaded } from '../features/attendance/attendanceSlice';
import { buildSampleAttendance } from '../features/attendance/sampleData';
import { summarize } from '../utils/calculations';
import { toDateString } from '../utils/date';
import { StatCards, statusItems } from './common';

export default function Dashboard() {
  const dispatch = useDispatch();
  const students = useSelector(selectStudents);
  const subjects = useSelector(selectSubjects);
  const records = useSelector(selectRecords);
  const threshold = useSelector(selectThreshold);
  const low = useSelector(selectLowAttendance);
  const [date, setDate] = useState(toDateString());
  const day = summarize(records.filter((r) => r.date === date));

  return (
    <>
      <section>
        <div className="row">
          <h2>Overview</h2>
          <label>
            Date
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </label>
        </div>
        <StatCards items={[['Total students', students.length], ...statusItems(day)]} />
        <p className="muted">
          Status counts are attendance entries on the selected date (one per student per subject).
        </p>
        {records.length === 0 && students.length > 0 && (
          <button onClick={() => dispatch(sampleAttendanceLoaded(buildSampleAttendance(students, subjects)))}>
            Load sample attendance
          </button>
        )}
      </section>
      <section>
        <div className="row">
          <h2>Low attendance</h2>
          <label>
            Threshold (%)
            <input
              type="number"
              min="0"
              max="100"
              value={threshold}
              onChange={(e) => dispatch(thresholdChanged(e.target.value))}
            />
          </label>
        </div>
        {low.length === 0 ? (
          <p className="muted">No student is below {threshold}%.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>ID</th><th>Name</th><th>Class</th><th>Attended</th><th>Attendance</th>
                </tr>
              </thead>
              <tbody>
                {low.map((s) => (
                  <tr key={s.id}>
                    <td>{s.id}</td>
                    <td>{s.name}</td>
                    <td>{s.department} {s.semester}-{s.section}</td>
                    <td>{s.attended}/{s.total}</td>
                    <td className="low">⚠ {s.percentage}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
