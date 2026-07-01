import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import './DashboardPage.css';

export default function DashboardPage() {
  const { user } = useAuth();
  const [accounts, setAccounts]         = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading]           = useState(true);

  useEffect(() => {
    Promise.all([api.get('/accounts'), api.get('/transactions?limit=5')])
      .then(([accRes, txRes]) => {
        setAccounts(accRes.data.accounts);
        setTransactions(txRes.data.transactions);
      })
      .finally(() => setLoading(false));
  }, []);

  const totalBalance = accounts.reduce((sum, a) => sum + a.balance, 0);

  if (loading) return <div className="loading">Loading dashboard…</div>;

  return (
    <div className="dashboard">
      <h1>Good morning, {user?.firstName} 👋</h1>
      <p className="subtitle">Here's your financial overview</p>

      <div className="stats-grid">
        <div className="stat-card card">
          <div className="stat-label">Total Balance</div>
          <div className="stat-value">${totalBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })}</div>
        </div>
        <div className="stat-card card">
          <div className="stat-label">Active Accounts</div>
          <div className="stat-value">{accounts.length}</div>
        </div>
        <div className="stat-card card">
          <div className="stat-label">Recent Transactions</div>
          <div className="stat-value">{transactions.length}</div>
        </div>
      </div>

      <div className="dashboard-grid">
        <section className="card">
          <div className="section-header">
            <h2>Your Accounts</h2>
            <Link to="/accounts" className="view-all">View all →</Link>
          </div>
          {accounts.length === 0 ? (
            <p className="empty">No accounts yet. <Link to="/accounts">Open one</Link></p>
          ) : (
            accounts.map((acc) => (
              <div key={acc._id} className="account-row">
                <div>
                  <div className="acc-type">{acc.accountType}</div>
                  <div className="acc-number">{acc.accountNumber}</div>
                </div>
                <div className="acc-balance">${acc.balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}</div>
              </div>
            ))
          )}
        </section>

        <section className="card">
          <div className="section-header">
            <h2>Recent Activity</h2>
            <Link to="/transactions" className="view-all">View all →</Link>
          </div>
          {transactions.length === 0 ? (
            <p className="empty">No transactions yet.</p>
          ) : (
            transactions.map((tx) => (
              <div key={tx.id} className="tx-row">
                <div className={`tx-type-badge ${tx.type}`}>{tx.type}</div>
                <div className="tx-desc">{tx.description || '—'}</div>
                <div className={`tx-amount ${tx.type === 'deposit' ? 'credit' : 'debit'}`}>
                  {tx.type === 'deposit' ? '+' : '-'}${tx.amount.toFixed(2)}
                </div>
              </div>
            ))
          )}
        </section>
      </div>
    </div>
  );
}
