import { useState } from 'react';
import { useApp, ADMIN_LOGIN } from '../context/AppContext.jsx';

export default function Login() {
  const { login, employees } = useApp();
  const [role, setRole] = useState('admin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const creds = role === 'admin'
    ? ADMIN_LOGIN
    : { email: employees[0]?.email || 'ananya@company.com', password: 'emp123' };

  const submit = (e) => {
    e.preventDefault();
    if (!email || !password) return setError('Enter your email and password.');
    const err = login(role, email, password);
    if (err) setError(err);
  };

  return (
    <div className="login">
      <section className="login-art">
        <div className="brand"><div className="brand-mark">AE</div>AttendEase</div>
        <div>
          <h1>Know who is in, who is away, and who is waiting on a decision.</h1>
          <p>Attendance marking, leave approvals and workforce reports in one place — built for HR teams and the people they support.</p>
        </div>
        <div>
          <div className="week" aria-hidden="true">
            {[60, 78, 90, 70, 52, 30].map((h, i) => <span key={i} style={{ height: `${h}%` }} />)}
          </div>
          <small>Employee Attendance and Leave Management System · Demo build</small>
        </div>
      </section>
      <section className="login-form-wrap">
        <form className="login-box" onSubmit={submit} noValidate>
          <h2>Welcome back</h2>
          <p>Sign in to continue to your workspace.</p>
          <div className="tabs" role="tablist">
            {['admin', 'employee'].map((r) => (
              <button type="button" key={r} className={role === r ? 'on' : ''} onClick={() => { setRole(r); setError(''); }}>
                {r === 'admin' ? 'Admin' : 'Employee'}
              </button>
            ))}
          </div>
          <div className="field">
            <label htmlFor="email">Email address</label>
            <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@company.com" autoComplete="username" />
          </div>
          <div className="field">
            <label htmlFor="pw">Password</label>
            <input id="pw" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" autoComplete="current-password" />
          </div>
          {error && <p className="err" role="alert">{error}</p>}
          <button className="btn block" type="submit">Sign in as {role === 'admin' ? 'Admin' : 'Employee'}</button>
          <div className="hint">
            <b>Demo {role} login</b><br />
            Email: {creds.email}<br />Password: {creds.password}
            <br /><button type="button" className="btn ghost sm" onClick={() => { setEmail(creds.email); setPassword(creds.password); setError(''); }}>Fill these details</button>
          </div>
        </form>
      </section>
    </div>
  );
}
