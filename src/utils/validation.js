export function normalizeStudent(student) {
  return {
    id: student.id.trim().toUpperCase(),
    name: student.name.trim(),
    department: student.department,
    semester: Number(student.semester),
    section: student.section,
    email: student.email.trim().toLowerCase(),
  };
}

// Returns an error message, or null when the student is valid.
export function validateStudent(input, existing, editingId = null) {
  const s = normalizeStudent(input);
  if (!s.id || !s.name || !s.department || !s.semester || !s.section || !s.email) {
    return 'All fields are required.';
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.email)) return 'Enter a valid email address.';
  const others = existing.filter((o) => o.id !== editingId);
  if (others.some((o) => o.id === s.id)) return `Student ID ${s.id} already exists.`;
  if (others.some((o) => o.email === s.email)) return 'This email is already in use.';
  return null;
}
