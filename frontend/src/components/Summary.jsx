import React, { useContext } from 'react';
import { TransactionContext } from '../context/TransactionContext';
import { PieChart, Pie, Cell, Tooltip, Legend } from 'recharts';

export default function Summary() {
  const { summary } = useContext(TransactionContext);

  // Colors for each category
  const COLORS = ["#FF6B6B", "#4ECDC4", "#FFD93D", "#6C63FF"];

  return (
    <div className="summary">
      <h2>Total Spend: ₹{summary.total_inr}</h2>
      <p>Total Transactions: {summary.count}</p>

      {summary.byCategory && summary.byCategory.length > 0 && (
        <PieChart width={300} height={250}>
          <Pie
            data={summary.byCategory}
            dataKey="total_inr"
            nameKey="category"
            cx="50%"
            cy="50%"
            outerRadius={80}
            label
          >
            {summary.byCategory.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip />
          <Legend />
        </PieChart>
      )}
    </div>
  );
}
