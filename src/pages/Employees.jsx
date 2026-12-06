import { useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { DEPARTMENTS } from '../data/seed.js';
import { Modal, PageHead, initials } from '../components/UI.jsx';

const blank = { name: '', department: DEPARTMENTS[0], designation: '', email: '' };

export default function Employees() {
  const { employees, addEmployee, updateEmployee, deleteEmployee } = useApp();
  const [q, setQ] = useState('');
  const [dept, setDept] = useState('All');
  const [editing, setEditing] = useState(null); // null | 'new' | employee object

  const list = employees.filter((e) =>
    (dept === 'All' || e.department === dept) &&
    `${e.id} ${e.name} ${e.email} ${e.designation}`.toLowerCase().includes(q.toLowerCase()));

  return (
    <>
      <PageHead title="Employees" subtitle={`${employees.length} people in the organisation`}>
        <button className="btn" onClick={() => setEditing('new')}>Add employee</button>
      </PageHead>
      <div className="card">
        <div className="toolbar">
          <input className="input" placeholder="Search by name, ID or email" value={q} onChange={(e) => setQ(e.target.value)} />
          <select className="input" style={{ maxWidth: 200 }} value={dept} onChange={(e) => setDept(e.target.value)}>
            <option>All</option>{DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}
          </select>
        </div>
        <div className="table-wrap"><table>
          <thead><tr><th>Employee ID</th><th>Name</th><th>Department</th><th>Designation</th><th>Email</th><th>Actions</th></tr></thead>
          <tbody>
            {list.map((e) => (
              <tr key={e.id}>
                <td><b>{e.id}</b></td>
                <td><div className="cell-name"><div className="avatar">{initials(e.name)}</div>{e.name}</div></td>
                <td>{e.department}</td><td>{e.designation}</td><td>{e.email}</td>
                <td><div className="actions">
                  <button className="btn ghost sm" onClick={() => setEditing(e)}>Edit</button>
                  <button className="btn outline-bad sm" onClick={() => window.confirm(`Delete ${e.name}? Their attendance and leave records will be removed too.`) && deleteEmployee(e.id)}>Delete</button>
                </div></td>
              </tr>
            ))}
          </tbody>
        </table></div>
        {list.length === 0 && <div className="empty">No employees match your search.</div>}
      </div>
      {editing && (
        <EmployeeForm
          initial={editing === 'new' ? blank : editing}
          isNew={editing === 'new'}
          existing={employees}
          onClose={() => setEditing(null)}
          onSave={(vals) => { editing === 'new' ? addEmployee(vals) : updateEmployee(editing.id, vals); setEditing(null); }}
        />
      )}
    </>
  );
}

function EmployeeForm({ initial, isNew, existing, onClose, onSave }) {
  const [f, setF] = useState({ name: initial.name, department: initial.department, designation: initial.designation, email: initial.email });
  const [error, setError] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = (e) => {
    e.preventDefault();
    if (!f.name.trim() || !f.designation.trim() || !f.email.trim()) return setError('Please fill in every field.');
    if (!/^\S+@\S+\.\S+$/.test(f.email)) return setError('Enter a valid email address.');
    if (existing.some((x) => x.email.toLowerCase() === f.email.toLowerCase() && x.id !== initial.id)) return setError('That email is already used by another employee.');
    onSave({ ...f, name: f.name.trim(), designation: f.designation.trim(), email: f.email.trim().toLowerCase() });
  };

  return (
    <Modal title={isNew ? 'Add employee' : `Edit ${initial.id}`} onClose={onClose}>
      <form onSubmit={submit} noValidate>
        <div className="form-grid">
          <div className="field"><label>Employee ID</label><input value={isNew ? 'Assigned automatically' : initial.id} disabled /></div>
          <div className="field"><label htmlFor="n">Full name</label><input id="n" value={f.name} onChange={set('name')} /></div>
          <div className="field"><label htmlFor="d">Department</label>
            <select id="d" value={f.department} onChange={set('department')}>{DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}</select></div>
          <div className="field"><label htmlFor="g">Designation</label><input id="g" value={f.designation} onChange={set('designation')} /></div>
          <div className="field full"><label htmlFor="m">Email</label><input id="m" type="email" value={f.email} onChange={set('email')} /></div>
        </div>
        {isNew && <p style={{ color: 'var(--muted)', fontSize: 13.5, marginTop: 0 }}>The new employee can sign in with this email and the password <b>emp123</b>.</p>}
        {error && <p className="err" role="alert">{error}</p>}
        <div className="modal-foot">
          <button type="button" className="btn ghost" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn">{isNew ? 'Add employee' : 'Save changes'}</button>
        </div>
      </form>
    </Modal>
  );
}
