import { toDateString } from '../../utils/date';

// Repeatable demo records for the last 20 weekdays.
export function buildSampleAttendance(students, subjects, today = new Date()) {
  const records = [];
  const day = new Date(today);
  let days = 0;
  while (days < 20) {
    day.setDate(day.getDate() - 1);
    if (day.getDay() === 0 || day.getDay() === 6) continue;
    days += 1;
    subjects.forEach((subject, j) => {
      if ((days + j) % 2) return;
      students
        .filter((s) => s.semester === subject.semester && s.department === subject.department)
        .forEach((student, i) => {
          const roll = (i * 37 + days * 17 + j * 11) % 100;
          // Every fifth student attends rarely, to show the low-attendance list.
          const absentBelow = i % 5 === 2 ? 70 : 12;
          let status = 'P';
          if (roll < absentBelow) status = 'A';
          else if (roll > 94) status = 'E';
          else if (roll > 90) status = 'PL';
          else if (roll > 82) status = 'L';
          records.push({
            date: toDateString(day),
            subjectId: subject.id,
            studentId: student.id,
            semester: student.semester,
            section: student.section,
            status,
          });
        });
    });
  }
  return records;
}
