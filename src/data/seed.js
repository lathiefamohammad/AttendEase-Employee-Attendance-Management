// Sample data that loads the first time the app opens.
export const pad = (n) => String(n).padStart(2, '0');
export const fmt = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const todayStr = () => fmt(new Date());
export const addDays = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return fmt(d); };
export const daysBetween = (s, e) => Math.round((new Date(e) - new Date(s)) / 864e5) + 1;

export const DEPARTMENTS = ['Engineering', 'Human Resources', 'Finance', 'Marketing', 'Operations', 'Sales'];
export const LEAVE_TYPES = ['Casual Leave', 'Sick Leave', 'Annual Leave', 'Maternity Leave', 'Emergency Leave'];
export const ANNUAL_LEAVE_QUOTA = 20;

const people = [
  ['Ananya Rao', 'Engineering', 'Software Engineer'],
  ['Rahul Verma', 'Engineering', 'Senior Developer'],
  ['Priya Sharma', 'Human Resources', 'HR Executive'],
  ['Karthik Reddy', 'Finance', 'Accounts Analyst'],
  ['Sneha Iyer', 'Marketing', 'Content Strategist'],
  ['Arjun Mehta', 'Operations', 'Operations Manager'],
  ['Divya Nair', 'Sales', 'Sales Executive'],
  ['Mohammed Faiz', 'Sales', 'Account Manager'],
  ['Lakshmi Prasad', 'Finance', 'Finance Lead'],
  ['Nikhil Das', 'Marketing', 'Digital Marketer'],
];

export function buildSeed() {
  const employees = people.map(([name, department, designation], i) => ({
    id: `EMP${String(i + 1).padStart(3, '0')}`,
    name, department, designation,
    email: `${name.split(' ')[0].toLowerCase()}@company.com`,
    password: 'emp123',
  }));

  const attendance = [];
  let n = 1;
  for (let back = 0; back < 20; back++) {
    const d = new Date(); d.setDate(d.getDate() - back);
    if (back > 0 && (d.getDay() === 0 || d.getDay() === 6)) continue; // skip weekends (always keep today)
    employees.forEach((e, i) => {
      const absent = (i * 5 + back * 4) % 7 === 0;
      attendance.push({ id: `A${n++}`, empId: e.id, date: fmt(d), status: absent ? 'Absent' : 'Present' });
    });
  }

  const leaves = [
    { empId: 'EMP001', type: 'Casual Leave', start: addDays(3), end: addDays(4), reason: 'Family function', status: 'Pending', appliedOn: addDays(-1) },
    { empId: 'EMP002', type: 'Sick Leave', start: addDays(-6), end: addDays(-5), reason: 'Viral fever', status: 'Approved', appliedOn: addDays(-7) },
    { empId: 'EMP004', type: 'Annual Leave', start: addDays(10), end: addDays(14), reason: 'Vacation trip', status: 'Pending', appliedOn: addDays(-2) },
    { empId: 'EMP005', type: 'Emergency Leave', start: addDays(-12), end: addDays(-12), reason: 'Urgent personal work', status: 'Rejected', appliedOn: addDays(-13) },
    { empId: 'EMP007', type: 'Sick Leave', start: addDays(1), end: addDays(1), reason: 'Dental appointment', status: 'Pending', appliedOn: addDays(0) },
    { empId: 'EMP003', type: 'Casual Leave', start: addDays(-15), end: addDays(-14), reason: 'Travel', status: 'Approved', appliedOn: addDays(-20) },
    { empId: 'EMP006', type: 'Annual Leave', start: addDays(20), end: addDays(24), reason: 'Home town visit', status: 'Pending', appliedOn: addDays(0) },
  ].map((l, i) => ({ id: `L${i + 1}`, ...l }));

  return { employees, attendance, leaves };
}
