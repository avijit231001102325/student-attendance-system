import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  selectFilteredStudents,
  selectStudentFilters,
  selectStudentSummaries,
  selectStudents,
  selectThreshold,
} from '../app/selectors';
import { studentAdded, studentDeleted, studentUpdated } from '../features/students/studentsSlice';
import { studentFiltersChanged, studentFiltersCleared } from '../features/filters/filtersSlice';
import { validateStudent } from '../utils/validation';
import { isBelowThreshold } from '../utils/calculations';
import { DEPARTMENTS, SECTIONS, SEMESTERS } from '../utils/constants';
import { Select, formatPercent } from './common';

const blank = { id: '', name: '', department: 'CSE', semester: 1, section: 'A', email: '' };

export default function Students() {
  const dispatch = useDispatch();
  const all = useSelector(selectStudents);
  const students = useSelector(selectFilteredStudents);
  const filters = useSelector(selectStudentFilters);
  const summaries = useSelector(selectStudentSummaries);
  const threshold = useSelector(selectThreshold);
  const [form, setForm] = useState(blank);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');

  const percentById = Object.fromEntries(summaries.map((s) => [s.id, s.percentage]));
  const field = (name) => (value) => setForm((f) => ({ ...f, [name]: value }));
  const filter = (name) => (value) => dispatch(studentFiltersChanged({ [name]: value }));

  const reset = () => {
    setForm(blank);
    setEditingId(null);
    setError('');
  };

  const submit = (event) => {
    event.preventDefault();
    const problem = validateStudent(form, all, editingId);
    if (problem) return setError(problem);
    dispatch(editingId ? studentUpdated(form) : studentAdded(form));
    reset();
  };

  const remove = (student) => {
    if (!window.confirm(`Delete ${student.name} and all of their attendance records?`)) return;
    dispatch(studentDeleted(student.id));
    if (student.id === editingId) reset();
  };

  return (
    <>
      <section>
        <h2>{editingId ? `Edit ${editingId}` : 'Add student'}</h2>
        <form onSubmit={submit} className="row" noValidate>
          <label>
            Student ID
            <input value={form.id} disabled={Boolean(editingId)} onChange={(e) => field('id')(e.target.value)} />
          </label>
          <label>
            Name
            <input value={form.name} onChange={(e) => field('name')(e.target.value)} />
          </label>
          <Select label="Department" value={form.department} onChange={field('department')} options={DEPARTMENTS} />
          <Select label="Semester" value={form.semester} onChange={field('semester')} options={SEMESTERS} />
          <Select label="Section" value={form.section} onChange={field('section')} options={SECTIONS} />
          <label>
            Email
            <input type="email" value={form.email} onChange={(e) => field('email')(e.target.value)} />
          </label>
          <button type="submit" className="primary">{editingId ? 'Save changes' : 'Add student'}</button>
          {editingId && <button type="button" onClick={reset}>Cancel</button>}
        </form>
        {error && <p className="notice error">{error}</p>}
      </section>

      <section>
        <h2>Students ({students.length})</h2>
        <div className="row">
          <label>
            Search by ID or name
            <input value={filters.search} onChange={(e) => filter('search')(e.target.value)} />
          </label>
          <Select label="Department" value={filters.department} onChange={filter('department')} options={DEPARTMENTS} all="All" />
          <Select label="Semester" value={filters.semester} onChange={filter('semester')} options={SEMESTERS} all="All" />
          <Select label="Section" value={filters.section} onChange={filter('section')} options={SECTIONS} all="All" />
          <button onClick={() => dispatch(studentFiltersCleared())}>Clear</button>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th><th>Name</th><th>Department</th><th>Sem</th><th>Sec</th>
                <th>Email</th><th>Attendance</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {students.map((s) => (
                <tr key={s.id}>
                  <td>{s.id}</td>
                  <td>{s.name}</td>
                  <td>{s.department}</td>
                  <td>{s.semester}</td>
                  <td>{s.section}</td>
                  <td>{s.email}</td>
                  <td className={isBelowThreshold(percentById[s.id], threshold) ? 'low' : ''}>
                    {formatPercent(percentById[s.id])}
                  </td>
                  <td className="actions">
                    <button onClick={() => { setForm(s); setEditingId(s.id); setError(''); }}>Edit</button>
                    <button onClick={() => remove(s)}>Delete</button>
                  </td>
                </tr>
              ))}
              {students.length === 0 && <tr><td colSpan="8" className="muted">No students found.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
