// Local calendar date as YYYY-MM-DD (toISOString() would give the UTC date).
export function toDateString(date = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function monthRange(month) {
  const [year, m] = month.split('-').map(Number);
  return { from: `${month}-01`, to: toDateString(new Date(year, m, 0)) };
}
