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
  const [loadTestStatus, setLoadTestStatus] = useState(null);
  const [loadTestLoading, setLoadTestLoading] = useState(false);

  useEffect(() => {
    Promise.all([api.get('/accounts'), api.get('/transactions?limit=5')])
      .then(([accRes, txRes]) => {
        setAccounts(accRes.data.accounts);
        setTransactions(txRes.data.transactions);
      })
      .finally(() => setLoading(false));
  }, []);

  const handlePushJobs = async (count) => {
    setLoadTestLoading(true);
    try {
      const res = await api.post('/admin/load-test', { count });
      setLoadTestStatus(res.data);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to push jobs');
    } finally {
      setLoadTestLoading(false);
    }
  };

  const handleClearJobs = async () => {
    setLoadTestLoading(true);
    try {
      const res = await api.delete('/admin/load-test');
      setLoadTestStatus({ message: res.data.message, queues: {} });
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to clear queues');
    } finally {
      setLoadTestLoading(false);
    }
  };

  const handleRefreshStatus = async () => {
    try {
      const res = await api.get('/admin/load-test');
      setLoadTestStatus(res.data);
    } catch (err) {
      console.error('Failed to fetch queue status:', err);
    }
  };

  const totalBalance = accounts.reduce((sum, a) => sum + parseFloat(a.balance), 0);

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
              <div key={acc.id} className="account-row">
                <div>
                  <div className="acc-type">{acc.accountType}</div>
                  <div className="acc-number">{acc.accountNumber}</div>
                </div>
                <div className="acc-balance">${parseFloat(acc.balance).toLocaleString('en-US', { minimumFractionDigits: 2 })}</div>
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
                  {tx.type === 'deposit' ? '+' : '-'}${parseFloat(tx.amount).toFixed(2)}
                </div>
              </div>
            ))
          )}
        </section>
      </div>

      {/* ── KEDA Load Test Panel ─────────────────────────── */}
      <div className="card keda-panel">
        <div className="section-header">
          <h2>⚡ KEDA Autoscale Simulator</h2>
          <button className="btn-ghost" onClick={handleRefreshStatus} disabled={loadTestLoading}>
            ↻ Refresh
          </button>
        </div>
        <p className="keda-desc">
          Push jobs onto the Redis queues that KEDA watches. When a queue exceeds the threshold,
          KEDA scales the service up within ~15 seconds.
        </p>

        <div className="keda-thresholds">
          <span>account-service:queue — scales at <strong>10 jobs/pod</strong></span>
          <span>transaction-service:queue — scales at <strong>5 jobs/pod</strong></span>
          <span>transaction-service:pending — scales at <strong>20 jobs/pod</strong></span>
        </div>

        <div className="keda-actions">
          <button className="btn-primary" onClick={() => handlePushJobs(10)}  disabled={loadTestLoading}>Push 10 jobs</button>
          <button className="btn-primary" onClick={() => handlePushJobs(50)}  disabled={loadTestLoading}>Push 50 jobs</button>
          <button className="btn-primary" onClick={() => handlePushJobs(100)} disabled={loadTestLoading}>Push 100 jobs</button>
          <button className="btn-danger"  onClick={handleClearJobs}           disabled={loadTestLoading}>🗑 Clear Queues</button>
        </div>

        {loadTestLoading && <p className="keda-status muted">Working…</p>}

        {loadTestStatus && !loadTestLoading && (
          <div className="keda-result">
            <p className="keda-msg">{loadTestStatus.message}</p>
            {loadTestStatus.queues && Object.keys(loadTestStatus.queues).length > 0 && (
              <div className="queue-depths">
                {Object.entries(loadTestStatus.queues).map(([name, len]) => (
                  <div key={name} className="queue-row">
                    <span className="queue-name">{name}</span>
                    <span className={`queue-len ${len > 0 ? 'active' : ''}`}>{len} jobs</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
