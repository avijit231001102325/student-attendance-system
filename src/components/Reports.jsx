import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  selectReportByDate,
  selectReportByMonth,
  selectReportByStudent,
  selectReportBySubject,
  selectReportFilters,
  selectReportRecords,
  selectReportSummary,
  selectStudentEntities,
  selectStudents,
  selectSubjects,
  selectThreshold,
} from '../app/selectors';
import { reportFiltersChanged, reportFiltersCleared } from '../features/filters/filtersSlice';
import { attendanceDeleted, attendanceUpdated } from '../features/attendance/attendanceSlice';
import { SECTIONS, SEMESTERS, STATUSES, STATUS_CODES } from '../utils/constants';
import { isBelowThreshold } from '../utils/calculations';
import { downloadCSV, toCSV } from '../utils/csv';
import { monthRange } from '../utils/date';
import AttendanceChart from './AttendanceChart';
import { Select, StatCards, formatPercent, statusItems } from './common';

const VIEWS = [
  ['student', 'Summary by student'],
  ['subject', 'Summary by subject'],
  ['date', 'Summary by date (daily)'],
  ['month', 'Summary by month'],
  ['records', 'Detailed records'],
];

const SUMMARY_SELECTORS = {
  student: selectReportByStudent,
  subject: selectReportBySubject,
  date: selectReportByDate,
  month: selectReportByMonth,
  records: selectReportByStudent,
};

export default function Reports() {
  const dispatch = useDispatch();
  const [view, setView] = useState('student');
  const filters = useSelector(selectReportFilters);
  const students = useSelector(selectStudents);
  const studentById = useSelector(selectStudentEntities);
  const subjects = useSelector(selectSubjects);
  const threshold = useSelector(selectThreshold);
  const records = useSelector(selectReportRecords);
  const summary = useSelector(selectReportSummary);
  const rows = useSelector(SUMMARY_SELECTORS[view]);
  const set = (name) => (value) => dispatch(reportFiltersChanged({ [name]: value }));

  // Daily and monthly reports are date-range presets.
  const daily = (date) => {
    if (!date) return;
    dispatch(reportFiltersChanged({ from: date, to: date }));
    setView('records');
  };
  const monthly = (month) => {
    if (!month) return;
    dispatch(reportFiltersChanged(monthRange(month)));
    setView('student');
  };

  const exportCSV = () => {
    const range = `${filters.from || 'start'}_to_${filters.to || 'latest'}`;
    if (view === 'records') {
      const columns = ['date', 'studentId', 'name', 'subjectId', 'semester', 'section', 'status'];
      const data = records.map((r) => ({ ...r, name: studentById[r.studentId]?.name }));
      downloadCSV(`attendance-records_${range}.csv`, toCSV(columns.map((key) => ({ key, label: key })), data));
      return;
    }
    const columns = [
      { key: 'label', label: view },
      ...STATUSES.map((s) => ({ key: s.code, label: s.label })),
      { key: 'attended', label: 'Attended' },
      { key: 'total', label: 'Total' },
      { key: 'percentage', label: 'Percentage' },
    ];
    downloadCSV(`attendance-by-${view}_${range}.csv`, toCSV(columns, rows));
  };

  return (
    <>
      <section>
        <h2>Filters</h2>
        <div className="row">
          <Select label="Student" value={filters.studentId} onChange={set('studentId')} all="All" options={students.map((s) => [s.id, `${s.id} ${s.name}`])} />
          <Select label="Subject" value={filters.subjectId} onChange={set('subjectId')} all="All" options={subjects.map((s) => [s.id, `${s.id} ${s.name}`])} />
          <Select label="Semester" value={filters.semester} onChange={set('semester')} all="All" options={SEMESTERS} />
          <Select label="Section" value={filters.section} onChange={set('section')} all="All" options={SECTIONS} />
          <label>From<input type="date" value={filters.from} onChange={(e) => set('from')(e.target.value)} /></label>
          <label>To<input type="date" value={filters.to} onChange={(e) => set('to')(e.target.value)} /></label>
          <button onClick={() => dispatch(reportFiltersCleared())}>Clear</button>
        </div>
        <div className="row">
          <label>Daily report<input type="date" onChange={(e) => daily(e.target.value)} /></label>
          <label>Monthly report<input type="month" onChange={(e) => monthly(e.target.value)} /></label>
        </div>
      </section>

      <section>
        <div className="row">
          <Select label="View" value={view} onChange={setView} options={VIEWS} />
          <button className="primary" disabled={records.length === 0} onClick={exportCSV}>Export CSV</button>
        </div>
        <StatCards items={[['Entries', summary.total], ...statusItems(summary), ['Attendance', formatPercent(summary.percentage)]]} />
        {records.length === 0 ? (
          <p className="muted">No attendance records match these filters.</p>
        ) : (
          <>
            <h2>Attendance percentage by {view === 'records' ? 'student' : view}</h2>
            <AttendanceChart rows={rows} threshold={threshold} />
            <div className="table-wrap">
              {view === 'records' ? (
                <table>
                  <thead>
                    <tr><th>Date</th><th>ID</th><th>Name</th><th>Subject</th><th>Class</th><th>Status</th><th>Actions</th></tr>
                  </thead>
                  <tbody>
                    {records.map((r) => (
                      <tr key={r.id}>
                        <td>{r.date}</td>
                        <td>{r.studentId}</td>
                        <td>{studentById[r.studentId]?.name}</td>
                        <td>{r.subjectId}</td>
                        <td>{r.semester}-{r.section}</td>
                        <td>
                          <select
                            aria-label="Status"
                            value={r.status}
                            onChange={(e) => dispatch(attendanceUpdated({ id: r.id, status: e.target.value }))}
                          >
                            {STATUS_CODES.map((code) => <option key={code}>{code}</option>)}
                          </select>
                        </td>
                        <td>
                          <button onClick={() => window.confirm('Delete this record?') && dispatch(attendanceDeleted(r.id))}>
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <table>
                  <thead>
                    <tr>
                      <th>{view}</th>
                      {STATUS_CODES.map((code) => <th key={code}>{code}</th>)}
                      <th>Total</th><th>Attendance</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((row) => (
                      <tr key={row.key}>
                        <td>{row.label}</td>
                        {STATUS_CODES.map((code) => <td key={code}>{row[code]}</td>)}
                        <td>{row.total}</td>
                        <td className={isBelowThreshold(row.percentage, threshold) ? 'low' : ''}>
                          {formatPercent(row.percentage)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </>
        )}
      </section>
    </>
  );
}
