import React from "react";
import { useTransactions } from "../context/TransactionContext";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";

dayjs.extend(utc);
dayjs.extend(timezone);

export default function TransactionList() {
  const { transactions } = useTransactions();

  return (
    <ul className="transaction-list">
      {transactions.map((tx) => (
        <li key={tx.id}>
          <span className={`category ${tx.category}`}>{tx.category}</span>
          <span>
            {dayjs.utc(tx.timestamp_utc).tz(dayjs.tz.guess()).format("YYYY-MM-DD HH:mm")}
          </span>
          <span>
            {tx.currency} {tx.amount}
          </span>
          {tx.description && <span>{tx.description}</span>}
        </li>
      ))}
    </ul>
  );
}
