import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { selectRecords, selectSubjects } from '../app/selectors';
import { subjectAdded, subjectDeleted } from '../features/subjects/subjectsSlice';
import { DEPARTMENTS, SEMESTERS } from '../utils/constants';
import { Select } from './common';

const blank = { id: '', name: '', department: 'CSE', semester: 1 };

export default function Subjects() {
  const dispatch = useDispatch();
  const subjects = useSelector(selectSubjects);
  const records = useSelector(selectRecords);
  const [form, setForm] = useState(blank);
  const [error, setError] = useState('');
  const field = (name) => (value) => setForm((f) => ({ ...f, [name]: value }));
  const used = new Set(records.map((r) => r.subjectId));

  const submit = (event) => {
    event.preventDefault();
    const id = form.id.trim().toUpperCase();
    if (!id || !form.name.trim()) return setError('Code and name are required.');
    if (subjects.some((s) => s.id === id)) return setError(`Subject ${id} already exists.`);
    dispatch(subjectAdded(form));
    setForm(blank);
    setError('');
  };

  return (
    <section>
      <h2>Subjects</h2>
      <form onSubmit={submit} className="row">
        <label>Code<input value={form.id} onChange={(e) => field('id')(e.target.value)} /></label>
        <label>Name<input value={form.name} onChange={(e) => field('name')(e.target.value)} /></label>
        <Select label="Department" value={form.department} onChange={field('department')} options={DEPARTMENTS} />
        <Select label="Semester" value={form.semester} onChange={field('semester')} options={SEMESTERS} />
        <button className="primary">Add subject</button>
      </form>
      {error && <p className="notice error">{error}</p>}
      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>Code</th><th>Name</th><th>Department</th><th>Semester</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {subjects.map((s) => (
              <tr key={s.id}>
                <td>{s.id}</td>
                <td>{s.name}</td>
                <td>{s.department}</td>
                <td>{s.semester}</td>
                <td>
                  <button
                    disabled={used.has(s.id)}
                    title={used.has(s.id) ? 'Has attendance records' : ''}
                    onClick={() => dispatch(subjectDeleted(s.id))}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
