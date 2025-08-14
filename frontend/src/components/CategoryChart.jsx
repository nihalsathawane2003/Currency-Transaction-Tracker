import React from 'react';
import { PieChart, Pie, Cell, Tooltip, Legend } from 'recharts';

const COLORS = {
  Food: '#ff6384',
  Travel: '#36a2eb',
  Utilities: '#ffcd56',
  Other: '#4bc0c0',
};

export default function CategoryChart({ data }) {
  return (
    <PieChart width={400} height={250}>
      <Pie data={data} dataKey="total_inr" nameKey="category" cx="50%" cy="50%" outerRadius={80} fill="#8884d8" label>
        {data.map((entry, index) => (
          <Cell key={index} fill={COLORS[entry.category] || '#ccc'} />
        ))}
      </Pie>
      <Tooltip />
      <Legend />
    </PieChart>
  );
}
