// frontend/src/context/TransactionContext.jsx
import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { api } from '../services/api';
import { io } from 'socket.io-client';
import dayjs from 'dayjs';

export const TransactionContext = createContext();

export function useTransactions() { return useContext(TransactionContext); }

const PENDING_KEY = 'pending_transactions_v1';

export function TransactionProvider({ children }) {
  const [transactions, setTransactions] = useState([]);
  const [summary, setSummary] = useState({ total_inr: 0, count: 0, byCategory: [] });
  const socketRef = useRef(null);

  // load initial data
  useEffect(() => {
    (async () => {
      try {
        const txRes = await api.getTransactions();
        setTransactions(txRes.data);
        const sumRes = await api.getSummary();
        setSummary(sumRes.data);
      } catch (e) {
        console.warn('Initial load failed (backend down?)', e.message || e);
        // keep empty and rely on pending queue
      }
    })();

    // socket
    socketRef.current = io('http://localhost:4000');
    socketRef.current.on('transaction_added', (row) => {
      // upsert by id
      setTransactions(prev => {
        const idx = prev.findIndex(p => p.id === row.id);
        if (idx >= 0) {
          // replace
          const copy = [...prev]; copy[idx] = row; return copy;
        }
        return [row, ...prev];
      });
      // refresh summary from server (or compute locally)
      api.getSummary().then(r => setSummary(r.data)).catch(()=>{});
    });

    // try sync pending when online
    window.addEventListener('online', trySyncPending);
    // also try at start
    trySyncPending();

    return () => {
      window.removeEventListener('online', trySyncPending);
      if (socketRef.current) socketRef.current.disconnect();
    };
  }, []);

  // add transaction (tries server; if offline store locally)
  async function addTransaction(payload) {
    // payload must include amount (number), currency, category, description optional
    // validation
    if (typeof payload.amount !== 'number' || payload.amount <= 0) {
      throw new Error('Amount must be number > 0');
    }
    if (payload.description && payload.description.length > 100) {
      throw new Error('Description too long');
    }

    const itemToSend = {
      amount: payload.amount,
      currency: payload.currency,
      category: payload.category,
      description: payload.description || '',
      timestamp_utc: new Date().toISOString()
    };

    // optimistic add: create local temp id (negative)
    const temp = { ...itemToSend, id: Math.floor(Math.random()*-1000000), converted_inr: (payload.currency === 'INR' ? payload.amount : null), status: navigator.onLine ? 'converted' : 'pending' };
    setTransactions(prev => [temp, ...prev]);

    if (!navigator.onLine) {
      // push to local pending queue
      const q = JSON.parse(localStorage.getItem(PENDING_KEY) || '[]');
      q.push(itemToSend);
      localStorage.setItem(PENDING_KEY, JSON.stringify(q));
      return { ok: true, pending: true };
    }

    // try to post to backend
    try {
      const res = await api.addTransaction(itemToSend);
      // server returns saved row; socket may also push it; ensure we upsert now
      const saved = res.data;
      setTransactions(prev => {
        const withoutTemp = prev.filter(t => t.id !== temp.id);
        return [saved, ...withoutTemp];
      });
      // refresh summary
      const sum = await api.getSummary();
      setSummary(sum.data);
      return { ok: true, row: saved };
    } catch (e) {
      // fallback: push to pending queue
      console.warn('addTransaction failed, saving to pending', e.message || e);
      const q = JSON.parse(localStorage.getItem(PENDING_KEY) || '[]');
      q.push(itemToSend);
      localStorage.setItem(PENDING_KEY, JSON.stringify(q));
      return { ok: false, pending: true };
    }
  }

  // sync local pending queue
  async function trySyncPending() {
    const pending = JSON.parse(localStorage.getItem(PENDING_KEY) || '[]');
    if (!pending || !pending.length) return;
    if (!navigator.onLine) return;
    try {
      // call /sync
      const res = await api.syncTransactions(pending);
      // if many ok, clear pending
      const okCount = (res.data || []).filter(x => x.ok).length;
      if (okCount > 0) {
        localStorage.removeItem(PENDING_KEY);
        // refresh list and summary
        const txRes = await api.getTransactions();
        setTransactions(txRes.data);
        const sumRes = await api.getSummary();
        setSummary(sumRes.data);
      } else {
        console.warn('Sync returned no ok items', res.data);
      }
      return res.data;
    } catch (e) {
      console.warn('trySyncPending failed:', e.message || e);
      return null;
    }
  }

  return (
    <TransactionContext.Provider value={{ transactions, summary, addTransaction, trySyncPending }}>
      {children}
    </TransactionContext.Provider>
  );
}
