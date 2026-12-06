import { useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { ANNUAL_LEAVE_QUOTA, LEAVE_TYPES, daysBetween, todayStr } from '../data/seed.js';
import { Badge, Modal, PageHead, initials } from '../components/UI.jsx';

export default function Leaves() {
  const { user } = useApp();
  return user.role === 'admin' ? <AdminLeaves /> : <MyLeaves />;
}

function AdminLeaves() {
  const { employees, leaves, decideLeave } = useApp();
  const [filter, setFilter] = useState('All');
  const empOf = (id) => employees.find((e) => e.id === id);
  const list = leaves.filter((l) => filter === 'All' || l.status === filter);
  return (
    <>
      <PageHead title="Leave Requests" subtitle="Review and decide on employee requests" />
      <div className="card">
        <div className="toolbar">
          {['All', 'Pending', 'Approved', 'Rejected'].map((s) => (
            <button key={s} className={`btn sm ${filter === s ? '' : 'ghost'}`} onClick={() => setFilter(s)}>{s}</button>
          ))}
        </div>
        <div className="table-wrap"><table>
          <thead><tr><th>Employee</th><th>Leave type</th><th>Dates</th><th>Reason</th><th>Status</th><th>Decision</th></tr></thead>
          <tbody>
            {list.map((l) => (
              <tr key={l.id}>
                <td><div className="cell-name"><div className="avatar">{initials(empOf(l.empId)?.name)}</div><div>{empOf(l.empId)?.name || l.empId}<small>{l.empId}</small></div></div></td>
                <td>{l.type}</td>
                <td>{l.start} → {l.end}<small>{daysBetween(l.start, l.end)} day(s)</small></td>
                <td style={{ maxWidth: 220 }}>{l.reason}</td>
                <td><Badge>{l.status}</Badge></td>
                <td>{l.status === 'Pending' ? (
                  <div className="actions">
                    <button className="btn good sm" onClick={() => decideLeave(l.id, 'Approved')}>Approve</button>
                    <button className="btn outline-bad sm" onClick={() => decideLeave(l.id, 'Rejected')}>Reject</button>
                  </div>) : <small>Decided</small>}</td>
              </tr>
            ))}
          </tbody>
        </table></div>
        {list.length === 0 && <div className="empty">No {filter === 'All' ? '' : filter.toLowerCase()} leave requests.</div>}
      </div>
    </>
  );
}

function MyLeaves() {
  const { user, leaves, applyLeave } = useApp();
  const [open, setOpen] = useState(false);
  const mine = leaves.filter((l) => l.empId === user.empId);
  const used = mine.filter((l) => l.status === 'Approved').reduce((s, l) => s + daysBetween(l.start, l.end), 0);
  const balance = Math.max(0, ANNUAL_LEAVE_QUOTA - used);
  return (
    <>
      <PageHead title="My Leaves" subtitle={`${balance} of ${ANNUAL_LEAVE_QUOTA} leave days remaining this year`}>
        <button className="btn" onClick={() => setOpen(true)}>Apply for leave</button>
      </PageHead>
      <div className="card">
        <h3>My leave requests</h3>
        <div className="table-wrap"><table>
          <thead><tr><th>Leave type</th><th>Start</th><th>End</th><th>Days</th><th>Reason</th><th>Applied on</th><th>Status</th></tr></thead>
          <tbody>
            {mine.map((l) => (
              <tr key={l.id}><td>{l.type}</td><td>{l.start}</td><td>{l.end}</td><td>{daysBetween(l.start, l.end)}</td><td style={{ maxWidth: 220 }}>{l.reason}</td><td>{l.appliedOn}</td><td><Badge>{l.status}</Badge></td></tr>
            ))}
          </tbody>
        </table></div>
        {mine.length === 0 && <div className="empty">You have not applied for leave yet.</div>}
      </div>
      {open && <LeaveForm balance={balance} onClose={() => setOpen(false)} onSave={(v) => { applyLeave({ empId: user.empId, ...v }); setOpen(false); }} />}
    </>
  );
}

function LeaveForm({ balance, onClose, onSave }) {
  const [f, setF] = useState({ type: LEAVE_TYPES[0], start: todayStr(), end: todayStr(), reason: '' });
  const [error, setError] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = (e) => {
    e.preventDefault();
    if (!f.start || !f.end) return setError('Choose a start and end date.');
    if (f.end < f.start) return setError('End date cannot be earlier than the start date.');
    if (!f.reason.trim()) return setError('Add a short reason for your leave.');
    if (daysBetween(f.start, f.end) > balance) return setError(`You only have ${balance} leave day(s) left.`);
    onSave({ ...f, reason: f.reason.trim() });
  };
  return (
    <Modal title="Apply for leave" onClose={onClose}>
      <form onSubmit={submit} noValidate>
        <div className="form-grid">
          <div className="field full"><label htmlFor="t">Leave type</label>
            <select id="t" value={f.type} onChange={set('type')}>{LEAVE_TYPES.map((t) => <option key={t}>{t}</option>)}</select></div>
          <div className="field"><label htmlFor="s">Start date</label><input id="s" type="date" value={f.start} onChange={set('start')} /></div>
          <div className="field"><label htmlFor="e">End date</label><input id="e" type="date" value={f.end} min={f.start} onChange={set('end')} /></div>
          <div className="field full"><label htmlFor="r">Reason</label><textarea id="r" value={f.reason} onChange={set('reason')} placeholder="Briefly explain why you need leave" /></div>
        </div>
        {error && <p className="err" role="alert">{error}</p>}
        <div className="modal-foot">
          <button type="button" className="btn ghost" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn">Submit request</button>
        </div>
      </form>
    </Modal>
  );
}
