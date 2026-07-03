import React, { useEffect, useState } from 'react';
import api from '../api/axios';
import './TransactionsPage.css';

const TX_TYPES = ['deposit', 'withdrawal'];

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState([]);
  const [accounts, setAccounts]         = useState([]);
  const [loading, setLoading]           = useState(true);
  const [showForm, setShowForm]         = useState(false);
  const [form, setForm]                 = useState({ account_id: '', type: 'deposit', amount: '', description: '' });
  const [submitting, setSubmitting]     = useState(false);
  const [error, setError]               = useState('');

  const fetchData = () =>
    Promise.all([api.get('/transactions'), api.get('/accounts')])
      .then(([txRes, accRes]) => {
        setTransactions(txRes.data.transactions);
        setAccounts(accRes.data.accounts);
      })
      .finally(() => setLoading(false));

  useEffect(() => { fetchData(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.account_id) { setError('Please select an account'); return; }
    setSubmitting(true);
    try {
      await api.post('/transactions', { ...form, amount: parseFloat(form.amount) });
      setShowForm(false);
      setForm({ account_id: '', type: 'deposit', amount: '', description: '' });
      fetchData();
    } catch (err) {
      setError(err.response?.data?.detail || err.response?.data?.message || 'Transaction failed');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="loading">Loading transactions…</div>;

  return (
    <div className="transactions-page">
      <div className="page-header">
        <div>
          <h1>Transactions</h1>
          <p className="subtitle">Your complete transaction history</p>
        </div>
        <button className="btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : '+ New Transaction'}
        </button>
      </div>

      {showForm && (
        <div className="card tx-form">
          <h3>New Transaction</h3>
          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="field">
                <label>Account</label>
                <select value={form.account_id} onChange={(e) => setForm({ ...form, account_id: e.target.value })} required>
                  <option value="">Select account</option>
                  {accounts.map((acc) => (
                    <option key={acc.id} value={acc.id}>
                      {acc.accountType} – {acc.accountNumber} (${parseFloat(acc.balance).toFixed(2)})
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label>Type</label>
                <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                  {TX_TYPES.map((t) => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
                </select>
              </div>
              <div className="field">
                <label>Amount ($)</label>
                <input type="number" min="0.01" step="0.01" placeholder="0.00" value={form.amount}
                  onChange={(e) => setForm({ ...form, amount: e.target.value })} required />
              </div>
              <div className="field">
                <label>Description (optional)</label>
                <input type="text" placeholder="e.g. Salary, Rent…" value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })} />
              </div>
            </div>
            {error && <p className="error-msg">{error}</p>}
            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? 'Processing…' : 'Submit'}
            </button>
          </form>
        </div>
      )}

      {transactions.length === 0 ? (
        <div className="card empty-state">No transactions yet.</div>
      ) : (
        <div className="card tx-table-wrapper">
          <table className="tx-table">
            <thead>
              <tr>
                <th>Type</th>
                <th>Description</th>
                <th>Amount</th>
                <th>Balance After</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((tx) => (
                <tr key={tx.id}>
                  <td><span className={`tx-type-badge ${tx.type}`}>{tx.type}</span></td>
                  <td>{tx.description || '—'}</td>
                  <td className={tx.type === 'deposit' ? 'credit' : 'debit'}>
                    {tx.type === 'deposit' ? '+' : '-'}${parseFloat(tx.amount).toFixed(2)}
                  </td>
                  <td>${parseFloat(tx.balance_after).toFixed(2)}</td>
                  <td><span className="status-dot completed">{tx.status}</span></td>
                  <td>{new Date(tx.created_at).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
