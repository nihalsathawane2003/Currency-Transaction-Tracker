import React from 'react';
import TransactionForm from './components/TransactionForm';
import Summary from './components/Summary';
import TransactionList from './components/TransactionList';
import { TransactionProvider } from './context/TransactionContext';

export default function App() {
  return (
    <TransactionProvider>
      <h1>Expense Tracker</h1>
      <TransactionForm />
      <Summary />
      <TransactionList />
    </TransactionProvider>
  );
}
