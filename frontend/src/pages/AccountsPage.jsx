import React, { useEffect, useState } from 'react';
import api from '../api/axios';
import './AccountsPage.css';

const ACCOUNT_TYPES = ['savings', 'checking', 'loan'];

export default function AccountsPage() {
  const [accounts, setAccounts]     = useState([]);
  const [loading, setLoading]       = useState(true);
  const [showForm, setShowForm]     = useState(false);
  const [form, setForm]             = useState({ accountType: 'savings', initialDeposit: '' });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError]           = useState('');

  const fetchAccounts = () =>
    api.get('/accounts').then((r) => setAccounts(r.data.accounts)).finally(() => setLoading(false));

  useEffect(() => { fetchAccounts(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await api.post('/accounts', {
        accountType: form.accountType,
        initialDeposit: parseFloat(form.initialDeposit) || 0,
      });
      setShowForm(false);
      setForm({ accountType: 'savings', initialDeposit: '' });
      fetchAccounts();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create account');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="loading">Loading accounts…</div>;

  return (
    <div className="accounts-page">
      <div className="page-header">
        <div>
          <h1>Accounts</h1>
          <p className="subtitle">Manage all your bank accounts</p>
        </div>
        <button className="btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : '+ Open Account'}
        </button>
      </div>

      {showForm && (
        <div className="card open-account-form">
          <h3>Open New Account</h3>
          <form onSubmit={handleSubmit}>
            <div className="field">
              <label>Account Type</label>
              <select value={form.accountType} onChange={(e) => setForm({ ...form, accountType: e.target.value })}>
                {ACCOUNT_TYPES.map((t) => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
              </select>
            </div>
            <div className="field">
              <label>Initial Deposit ($)</label>
              <input
                type="number"
                min="0"
                step="0.01"
                placeholder="0.00"
                value={form.initialDeposit}
                onChange={(e) => setForm({ ...form, initialDeposit: e.target.value })}
              />
            </div>
            {error && <p className="error-msg">{error}</p>}
            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? 'Creating…' : 'Open Account'}
            </button>
          </form>
        </div>
      )}

      {accounts.length === 0 ? (
        <div className="card empty-state">
          <p>You have no accounts yet. Open one to get started.</p>
        </div>
      ) : (
        <div className="accounts-grid">
          {accounts.map((acc) => (
            <div key={acc.id} className={`account-card card ${acc.accountType}`}>
              <div className="card-header">
                <span className="acc-type-label">{acc.accountType}</span>
                <span className={`status-badge ${acc.isActive ? 'active' : 'inactive'}`}>
                  {acc.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>
              <div className="acc-balance-large">
                ${parseFloat(acc.balance).toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </div>
              <div className="acc-number-display">{acc.accountNumber}</div>
              <div className="acc-currency">{acc.currency}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
