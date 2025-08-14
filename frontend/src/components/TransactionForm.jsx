import React, { useState, useContext } from 'react';
import { TransactionContext } from '../context/TransactionContext';

export default function TransactionForm() {
  const { addTransaction } = useContext(TransactionContext);
  const [amount, setAmount] = useState('');
  const [currency, setCurrency] = useState('INR');
  const [category, setCategory] = useState('Food');
  const [description, setDescription] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();

    const amountNumber = Number(amount);

    if (isNaN(amountNumber) || amountNumber <= 0) {
      alert("Please enter a valid amount greater than 0");
      return;
    }

    addTransaction({
      amount: amountNumber, // ✅ ensure number
      currency,
      category,
      description,
      timestamp_utc: new Date().toISOString() // optional if needed
    });

    setAmount('');
    setDescription('');
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="number"
        placeholder="Amount"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
      />
      <select value={currency} onChange={(e) => setCurrency(e.target.value)}>
        <option value="INR">INR</option>
        <option value="USD">USD</option>
      </select>
      <select value={category} onChange={(e) => setCategory(e.target.value)}>
        <option value="Food">Food</option>
        <option value="Travel">Travel</option>
        <option value="Utilities">Utilities</option>
        <option value="Other">Other</option>
      </select>
      <input
        type="text"
        placeholder="Description (optional)"
        value={description}
        maxLength={100}
        onChange={(e) => setDescription(e.target.value)}
      />
      <button type="submit">Add</button>
    </form>
  );
}
