import { useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { todayStr } from '../data/seed.js';
import { Badge, PageHead, initials } from '../components/UI.jsx';

export default function Attendance() {
  const { user } = useApp();
  return user.role === 'admin' ? <AdminAttendance /> : <MyAttendance />;
}

function AdminAttendance() {
  const { employees, attendance, markAttendance } = useApp();
  const [date, setDate] = useState(todayStr());
  const [histEmp, setHistEmp] = useState('All');
  const statusOf = (id) => attendance.find((a) => a.empId === id && a.date === date)?.status;
  const nameOf = (id) => employees.find((e) => e.id === id)?.name || id;
  const history = attendance
    .filter((a) => histEmp === 'All' || a.empId === histEmp)
    .sort((a, b) => b.date.localeCompare(a.date) || a.empId.localeCompare(b.empId))
    .slice(0, 40);

  return (
    <>
      <PageHead title="Attendance" subtitle="Mark attendance and review history" />
      <div className="card" style={{ marginBottom: 18 }}>
        <div className="toolbar">
          <h3 style={{ margin: 0 }}>Mark attendance for</h3>
          <input type="date" className="input" style={{ maxWidth: 180 }} value={date} max={todayStr()} onChange={(e) => e.target.value && setDate(e.target.value)} />
          <button className="btn ghost sm" onClick={() => employees.forEach((e) => !statusOf(e.id) && markAttendance(e.id, date, 'Present'))}>Mark all unmarked as Present</button>
        </div>
        <div className="table-wrap"><table>
          <thead><tr><th>Employee</th><th>Department</th><th>Date</th><th>Status</th><th>Mark as</th></tr></thead>
          <tbody>
            {employees.map((e) => {
              const s = statusOf(e.id);
              return (
                <tr key={e.id}>
                  <td><div className="cell-name"><div className="avatar">{initials(e.name)}</div><div>{e.name}<small>{e.id}</small></div></div></td>
                  <td>{e.department}</td><td>{date}</td>
                  <td><Badge>{s || 'None'}</Badge></td>
                  <td><div className="actions">
                    <button className={`btn sm ${s === 'Present' ? 'pick-on-good' : 'ghost'}`} onClick={() => markAttendance(e.id, date, 'Present')}>Present</button>
                    <button className={`btn sm ${s === 'Absent' ? 'pick-on-bad' : 'ghost'}`} onClick={() => markAttendance(e.id, date, 'Absent')}>Absent</button>
                  </div></td>
                </tr>
              );
            })}
          </tbody>
        </table></div>
      </div>
      <div className="card">
        <div className="toolbar">
          <h3 style={{ margin: 0 }}>Attendance history</h3>
          <select className="input" style={{ maxWidth: 240 }} value={histEmp} onChange={(e) => setHistEmp(e.target.value)}>
            <option value="All">All employees</option>
            {employees.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
          </select>
        </div>
        <div className="table-wrap"><table>
          <thead><tr><th>Date</th><th>Employee</th><th>Status</th></tr></thead>
          <tbody>{history.map((a) => <tr key={a.id}><td>{a.date}</td><td>{nameOf(a.empId)} <small>{a.empId}</small></td><td><Badge>{a.status}</Badge></td></tr>)}</tbody>
        </table></div>
        {history.length === 0 && <div className="empty">No attendance records yet.</div>}
      </div>
    </>
  );
}

function MyAttendance() {
  const { user, attendance, markAttendance } = useApp();
  const today = todayStr();
  const mine = attendance.filter((a) => a.empId === user.empId).sort((a, b) => b.date.localeCompare(a.date));
  const todayRec = mine.find((a) => a.date === today);
  const present = mine.filter((a) => a.status === 'Present').length;
  return (
    <>
      <PageHead title="My Attendance" subtitle={`${present} present, ${mine.length - present} absent on record`}>
        {todayRec?.status === 'Present'
          ? <Badge>Present</Badge>
          : <button className="btn" onClick={() => markAttendance(user.empId, today, 'Present')}>Check in for today</button>}
      </PageHead>
      <div className="card">
        <h3>Attendance history</h3>
        <div className="table-wrap"><table>
          <thead><tr><th>Date</th><th>Status</th></tr></thead>
          <tbody>{mine.map((a) => <tr key={a.id}><td>{a.date}</td><td><Badge>{a.status}</Badge></td></tr>)}</tbody>
        </table></div>
        {mine.length === 0 && <div className="empty">Nothing recorded yet. Check in to create your first record.</div>}
      </div>
    </>
  );
}
