import React from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Layout.css';

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <span className="brand-icon">🏦🧐</span>
          <span>NexBank</span>
        </div>
        <nav className="sidebar-nav">
          <NavLink to="/"            end className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>📊 Dashboard</NavLink>
          <NavLink to="/accounts"        className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>💳 Accounts</NavLink>
          <NavLink to="/transactions"    className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>📑 Transactions</NavLink>
        </nav>
        <div className="sidebar-footer">
          <div className="user-info">
            <div className="avatar">{user?.firstName?.[0]}{user?.lastName?.[0]}</div>
            <div>
              <div className="user-name">{user?.firstName} {user?.lastName}</div>
              <div className="user-email">{user?.email}</div>
            </div>
          </div>
          <button className="btn-secondary" onClick={handleLogout}>Logout</button>
        </div>
      </aside>
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
