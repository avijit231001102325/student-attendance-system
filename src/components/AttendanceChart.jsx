import {
  Bar, BarChart, CartesianGrid, Cell, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';

const OK = '#2a78d6';
const LOW = '#d03b3b';

export default function AttendanceChart({ rows, threshold }) {
  return (
    <>
      <p className="legend">
        <i style={{ background: OK }} /> At or above {threshold}%
        <i style={{ background: LOW }} /> Below {threshold}%
      </p>
      <div className="table-wrap">
        <div style={{ minWidth: Math.max(320, rows.length * 44) }}>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={rows} margin={{ top: 8, right: 8, bottom: 8, left: 0 }}>
              <CartesianGrid vertical={false} stroke="#e6e6e3" />
              <XAxis dataKey="key" tick={{ fontSize: 11 }} />
              <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 11 }} />
              <Tooltip
                formatter={(value) => [`${value}%`, 'Attendance']}
                labelFormatter={(key) => rows.find((r) => r.key === key)?.label ?? key}
              />
              <ReferenceLine y={threshold} stroke="#52514e" strokeDasharray="4 4" />
              <Bar dataKey="percentage" maxBarSize={32} radius={[4, 4, 0, 0]} isAnimationActive={false}>
                {rows.map((row) => (
                  <Cell key={row.key} fill={row.percentage < threshold ? LOW : OK} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </>
  );
}
