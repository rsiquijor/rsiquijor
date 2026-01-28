'use client';

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';

const data = [
  { name: 'Checkout API', consumed: 45, remaining: 55 },
  { name: 'Payment Service', consumed: 12, remaining: 88 },
  { name: 'User Auth', consumed: 8, remaining: 92 },
  { name: 'Inventory API', consumed: 78, remaining: 22 },
  { name: 'Cart Service', consumed: 23, remaining: 77 },
  { name: 'Search API', consumed: 15, remaining: 85 },
];

export function SLOBurnChart() {
  return (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 5, right: 30, left: 100, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" horizontal={false} />
          <XAxis
            type="number"
            domain={[0, 100]}
            tickFormatter={(value) => `${value}%`}
            stroke="#94a3b8"
            fontSize={12}
          />
          <YAxis
            type="category"
            dataKey="name"
            stroke="#94a3b8"
            fontSize={12}
            width={90}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#1e293b',
              border: '1px solid #334155',
              borderRadius: '8px',
              fontSize: '12px',
            }}
            formatter={(value: number, name: string) => [
              `${value}%`,
              name === 'consumed' ? 'Consumed' : 'Remaining',
            ]}
          />
          <Bar dataKey="consumed" stackId="a" radius={[0, 0, 0, 0]}>
            {data.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={entry.consumed > 50 ? '#ef4444' : entry.consumed > 30 ? '#f59e0b' : '#6366f1'}
              />
            ))}
          </Bar>
          <Bar dataKey="remaining" stackId="a" fill="#334155" radius={[0, 4, 4, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
