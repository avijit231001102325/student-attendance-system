import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { selectClassStudents, selectRecordEntities, selectSubjects } from '../app/selectors';
import { recordId, saveAttendance, saveStatusReset } from '../features/attendance/attendanceSlice';
import { STATUSES, SECTIONS, SEMESTERS } from '../utils/constants';
import { summarize } from '../utils/calculations';
import { toDateString } from '../utils/date';
import { Select, StatCards, statusItems } from './common';

export default function MarkAttendance() {
  const subjects = useSelector(selectSubjects);
  const saving = useSelector((state) => state.attendance.saveStatus === 'saving');
  const [date, setDate] = useState(toDateString());
  const [semester, setSemester] = useState(subjects[0]?.semester ?? 1);
  const [subjectId, setSubjectId] = useState(subjects[0]?.id ?? '');
  const [section, setSection] = useState('A');
  const options = subjects.filter((s) => s.semester === Number(semester));

  const changeSemester = (value) => {
    setSemester(value);
    setSubjectId(subjects.find((s) => s.semester === Number(value))?.id ?? '');
  };

  return (
    <>
      <section>
        <h2>Select class</h2>
        <div className="row">
          <label>
            Date
            <input type="date" value={date} max={toDateString()} disabled={saving} onChange={(e) => setDate(e.target.value)} />
          </label>
          <Select label="Semester" value={semester} onChange={changeSemester} options={SEMESTERS} disabled={saving} />
          <Select
            label="Subject"
            value={subjectId}
            onChange={setSubjectId}
            options={options.map((s) => [s.id, `${s.id} ${s.name} (${s.department})`])}
            disabled={saving}
          />
          <Select label="Section" value={section} onChange={setSection} options={SECTIONS} disabled={saving} />
        </div>
      </section>
      {date && subjectId ? (
        // A new key gives each class session its own unsaved draft.
        <Register key={`${date}|${subjectId}|${section}`} date={date} subjectId={subjectId} section={section} />
      ) : (
        <p className="notice">Choose a date and a subject. Add subjects on the Subjects tab.</p>
      )}
    </>
  );
}

function Register({ date, subjectId, section }) {
  const dispatch = useDispatch();
  const students = useSelector((state) => selectClassStudents(state, subjectId, section));
  const saved = useSelector(selectRecordEntities);
  const { saveStatus, error } = useSelector((state) => state.attendance);
  const [draft, setDraft] = useState({});
  const saving = saveStatus === 'saving';

  useEffect(() => {
    dispatch(saveStatusReset());
  }, [dispatch]);

  const savedFor = (student) => saved[recordId({ date, subjectId, studentId: student.id })];
  const statusOf = (student) => draft[student.id] ?? savedFor(student)?.status;
  const marked = students.filter(statusOf);
  const isUpdate = students.some(savedFor);
  const changed = students.some((s) => draft[s.id] && draft[s.id] !== savedFor(s)?.status);

  const mark = (id, status) => {
    dispatch(saveStatusReset());
    setDraft((d) => ({ ...d, [id]: status }));
  };

  const save = async () => {
    const records = marked.map((s) => ({
      date,
      subjectId,
      studentId: s.id,
      semester: savedFor(s)?.semester ?? s.semester,
      section: savedFor(s)?.section ?? s.section,
      status: statusOf(s),
    }));
    const result = await dispatch(saveAttendance(records));
    if (saveAttendance.fulfilled.match(result)) setDraft({});
  };

  if (students.length === 0) {
    return <p className="notice">No students are registered for this class.</p>;
  }

  return (
    <section>
      <div className="row">
        <h2>Register ({marked.length}/{students.length} marked)</h2>
        <button disabled={saving} onClick={() => setDraft(Object.fromEntries(students.map((s) => [s.id, 'P'])))}>
          Mark all present
        </button>
      </div>
      {isUpdate && (
        <p className="notice">Attendance already exists for this date and subject. Saving will update it.</p>
      )}
      <StatCards items={[['Total students', students.length], ...statusItems(summarize(marked.map((s) => ({ status: statusOf(s) }))))]} />
      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>ID</th><th>Name</th><th>Status</th></tr>
          </thead>
          <tbody>
            {students.map((s) => (
              <tr key={s.id}>
                <td>{s.id}</td>
                <td>{s.name}</td>
                <td>
                  <div className="statuses">
                    {STATUSES.map(({ code, label }) => (
                      <button
                        key={code}
                        title={label}
                        aria-label={`${s.name}: ${label}`}
                        aria-pressed={statusOf(s) === code}
                        className={statusOf(s) === code ? 'active' : ''}
                        disabled={saving}
                        onClick={() => mark(s.id, code)}
                      >
                        {code}
                      </button>
                    ))}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="muted">{STATUSES.map((s) => `${s.code} = ${s.label}`).join(' · ')}</p>
      <button className="primary" disabled={saving || !changed} onClick={save}>
        {saving ? 'Saving…' : isUpdate ? 'Update attendance' : 'Save attendance'}
      </button>
      {saveStatus === 'succeeded' && <p className="notice success">Attendance saved.</p>}
      {saveStatus === 'failed' && <p className="notice error">{error}</p>}
    </section>
  );
}
