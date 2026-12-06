import { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import { Icon } from './Icons.jsx';
import { initials } from './UI.jsx';

export default function Layout({ children }) {
  const { user, logout, toast, resetDemo } = useApp();
  const [open, setOpen] = useState(false);
  useLocation();
  const isAdmin = user.role === 'admin';
  const links = isAdmin
    ? [['/', 'Dashboard', 'home'], ['/employees', 'Employees', 'users'], ['/attendance', 'Attendance', 'cal'], ['/leaves', 'Leave Requests', 'leave'], ['/reports', 'Reports', 'chart']]
    : [['/', 'My Dashboard', 'home'], ['/attendance', 'My Attendance', 'cal'], ['/leaves', 'My Leaves', 'leave']];

  return (
    <div className="shell">
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <div className="brand"><div className="brand-mark">AE</div>AttendEase</div>
        <nav className="nav">
          {links.map(([to, label, icon]) => (
            <NavLink key={to} to={to} end={to === '/'} onClick={() => setOpen(false)}>
              <Icon name={icon} />{label}
            </NavLink>
          ))}
        </nav>
        <div className="side-foot">
          Signed in as <b>{isAdmin ? 'Administrator' : 'Employee'}</b>
          {isAdmin && <button onClick={() => window.confirm('Restore the original sample data? Your changes will be lost.') && resetDemo()}>Reset demo data</button>}
          <button onClick={logout}>Log out</button>
        </div>
      </aside>
      <div className="main">
        <header className="topbar">
          <button className="menu-btn" onClick={() => setOpen(!open)} aria-label="Toggle menu">☰</button>
          <span style={{ color: 'var(--muted)' }}>{new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</span>
          <div className="who">
            <div className="avatar">{initials(user.name)}</div>
            <div><b>{user.name}</b><small>{user.email}</small></div>
          </div>
        </header>
        <main className="content">{children}</main>
      </div>
      {toast && <div className={`toast ${toast.type}`} role="status">{toast.msg}</div>}
    </div>
  );
}
