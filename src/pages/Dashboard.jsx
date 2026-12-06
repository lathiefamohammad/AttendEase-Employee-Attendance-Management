import { useApp } from '../context/AppContext.jsx';
import { ANNUAL_LEAVE_QUOTA, addDays, daysBetween, todayStr } from '../data/seed.js';
import { Badge, BarChart, PageHead, StatCard, initials } from '../components/UI.jsx';
import { Link } from 'react-router-dom';

export default function Dashboard() {
  const { user } = useApp();
  return user.role === 'admin' ? <AdminDashboard /> : <EmployeeDashboard />;
}

function AdminDashboard() {
  const { employees, attendance, leaves, decideLeave } = useApp();
  const today = todayStr();
  const todays = attendance.filter((a) => a.date === today);
  const present = todays.filter((a) => a.status === 'Present').length;
  const absent = todays.filter((a) => a.status === 'Absent').length;
  const pending = leaves.filter((l) => l.status === 'Pending');
  const empOf = (id) => employees.find((e) => e.id === id);

  const week = [6, 5, 4, 3, 2, 1, 0].map((n) => {
    const d = addDays(-n);
    return { label: d.slice(5), value: attendance.filter((a) => a.date === d && a.status === 'Present').length };
  });

  return (
    <>
      <PageHead title="Dashboard" subtitle="Workforce overview for today" />
      <div className="grid stats">
        <StatCard label="Total Employees" value={employees.length} icon="users" />
        <StatCard label="Present Today" value={present} icon="check" tone="g" />
        <StatCard label="Absent Today" value={absent} icon="x" tone="r" />
        <StatCard label="Pending Leave Requests" value={pending.length} icon="clock" tone="a" />
      </div>
      <div className="grid two">
        <div className="card">
          <h3>Pending leave requests</h3>
          {pending.length === 0 ? <div className="empty">No requests are waiting for a decision.</div> : (
            <div className="table-wrap"><table>
              <thead><tr><th>Employee</th><th>Type</th><th>Dates</th><th>Decision</th></tr></thead>
              <tbody>
                {pending.slice(0, 5).map((l) => (
                  <tr key={l.id}>
                    <td><div className="cell-name"><div className="avatar">{initials(empOf(l.empId)?.name)}</div>{empOf(l.empId)?.name}</div></td>
                    <td>{l.type}</td>
                    <td>{l.start} → {l.end}<small>{daysBetween(l.start, l.end)} day(s)</small></td>
                    <td><div className="actions">
                      <button className="btn good sm" onClick={() => decideLeave(l.id, 'Approved')}>Approve</button>
                      <button className="btn outline-bad sm" onClick={() => decideLeave(l.id, 'Rejected')}>Reject</button>
                    </div></td>
                  </tr>
                ))}
              </tbody>
            </table></div>
          )}
          {pending.length > 5 && <p style={{ marginBottom: 0 }}><Link to="/leaves">See all {pending.length} requests</Link></p>}
        </div>
        <div className="card">
          <h3>Employees present, last 7 days</h3>
          <BarChart data={week} />
        </div>
      </div>
    </>
  );
}

function EmployeeDashboard() {
  const { user, attendance, leaves, markAttendance } = useApp();
  const today = todayStr();
  const mine = attendance.filter((a) => a.empId === user.empId).sort((a, b) => b.date.localeCompare(a.date));
  const todayRec = mine.find((a) => a.date === today);
  const presentDays = mine.filter((a) => a.status === 'Present').length;
  const pct = mine.length ? Math.round((presentDays / mine.length) * 100) : 0;
  const myLeaves = leaves.filter((l) => l.empId === user.empId);
  const used = myLeaves.filter((l) => l.status === 'Approved').reduce((s, l) => s + daysBetween(l.start, l.end), 0);

  return (
    <>
      <PageHead title={`Hello, ${user.name.split(' ')[0]}`} subtitle="Your attendance and leave at a glance">
        {todayRec?.status === 'Present'
          ? <Badge>Present</Badge>
          : <button className="btn" onClick={() => markAttendance(user.empId, today, 'Present')}>Check in for today</button>}
      </PageHead>
      <div className="grid stats">
        <StatCard label="Today's Status" value={todayRec ? todayRec.status : 'Not marked'} icon="clock" tone={todayRec?.status === 'Present' ? 'g' : todayRec ? 'r' : 'a'} />
        <StatCard label="Attendance Rate" value={`${pct}%`} icon="chart" />
        <StatCard label="Pending Requests" value={myLeaves.filter((l) => l.status === 'Pending').length} icon="leave" tone="a" />
        <StatCard label="Leave Balance (days)" value={Math.max(0, ANNUAL_LEAVE_QUOTA - used)} icon="cal" tone="g" />
      </div>
      <div className="card">
        <h3>Recent attendance</h3>
        <div className="table-wrap"><table>
          <thead><tr><th>Date</th><th>Status</th></tr></thead>
          <tbody>{mine.slice(0, 7).map((a) => <tr key={a.id}><td>{a.date}</td><td><Badge>{a.status}</Badge></td></tr>)}</tbody>
        </table></div>
      </div>
    </>
  );
}
