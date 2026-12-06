import { useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { DEPARTMENTS, LEAVE_TYPES, daysBetween } from '../data/seed.js';
import { Badge, BarChart, Donut, PageHead } from '../components/UI.jsx';

const pctOf = (p, t) => (t ? Math.round((p / t) * 100) : 0);

export default function Reports() {
  const { employees, attendance, leaves } = useApp();
  const [empId, setEmpId] = useState(employees[0]?.id || '');

  const rows = employees.map((e) => {
    const recs = attendance.filter((a) => a.empId === e.id);
    const present = recs.filter((a) => a.status === 'Present').length;
    return { ...e, present, absent: recs.length - present, pct: pctOf(present, recs.length) };
  });
  const deptData = DEPARTMENTS.map((d) => {
    const inDept = rows.filter((r) => r.department === d);
    const p = inDept.reduce((s, r) => s + r.present, 0);
    const t = inDept.reduce((s, r) => s + r.present + r.absent, 0);
    return { label: d.split(' ')[0], value: pctOf(p, t) };
  }).filter((d, i) => rows.some((r) => r.department === DEPARTMENTS[i]));

  const count = (s) => leaves.filter((l) => l.status === s).length;
  const typeData = LEAVE_TYPES.map((t) => ({ label: t.replace(' Leave', ''), value: leaves.filter((l) => l.type === t).length }));
  const history = attendance.filter((a) => a.empId === empId).sort((a, b) => b.date.localeCompare(a.date));
  const selected = rows.find((r) => r.id === empId);

  return (
    <>
      <PageHead title="Reports" subtitle="Attendance and leave summaries" />
      <div className="grid eq" style={{ marginBottom: 18 }}>
        <div className="card"><h3>Attendance rate by department (%)</h3><BarChart data={deptData} /></div>
        <div className="card">
          <h3>Leave requests by status</h3>
          <Donut items={[
            { label: 'Approved', value: count('Approved'), color: '#14804a' },
            { label: 'Pending', value: count('Pending'), color: '#e0a21b' },
            { label: 'Rejected', value: count('Rejected'), color: '#b42318' },
          ]} />
          <h3 style={{ marginTop: 22 }}>Leave requests by type</h3>
          <BarChart data={typeData} color="#173660" />
        </div>
      </div>
      <div className="card" style={{ marginBottom: 18 }}>
        <h3>Attendance summary by employee</h3>
        <div className="table-wrap"><table>
          <thead><tr><th>Employee</th><th>Department</th><th>Present</th><th>Absent</th><th>Attendance rate</th></tr></thead>
          <tbody>{rows.map((r) => (
            <tr key={r.id}><td>{r.name}<small>{r.id}</small></td><td>{r.department}</td><td>{r.present}</td><td>{r.absent}</td>
              <td><div className="pct"><div className="meter"><i className={r.pct < 75 ? 'low' : ''} style={{ width: `${r.pct}%` }} /></div><b>{r.pct}%</b></div></td></tr>
          ))}</tbody>
        </table></div>
      </div>
      <div className="grid eq">
        <div className="card">
          <div className="toolbar">
            <h3 style={{ margin: 0 }}>Employee attendance history</h3>
            <select className="input" value={empId} onChange={(e) => setEmpId(e.target.value)}>
              {employees.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
            </select>
          </div>
          {selected && <p style={{ marginTop: 0, color: 'var(--muted)' }}>{selected.present} present · {selected.absent} absent · {selected.pct}% rate</p>}
          <div className="table-wrap" style={{ maxHeight: 320 }}><table>
            <thead><tr><th>Date</th><th>Status</th></tr></thead>
            <tbody>{history.map((a) => <tr key={a.id}><td>{a.date}</td><td><Badge>{a.status}</Badge></td></tr>)}</tbody>
          </table></div>
        </div>
        <div className="card">
          <h3>Leave summary by employee</h3>
          <div className="table-wrap"><table>
            <thead><tr><th>Employee</th><th>Requests</th><th>Approved days</th></tr></thead>
            <tbody>{employees.map((e) => {
              const mine = leaves.filter((l) => l.empId === e.id);
              const days = mine.filter((l) => l.status === 'Approved').reduce((s, l) => s + daysBetween(l.start, l.end), 0);
              return <tr key={e.id}><td>{e.name}</td><td>{mine.length}</td><td>{days}</td></tr>;
            })}</tbody>
          </table></div>
        </div>
      </div>
    </>
  );
}
