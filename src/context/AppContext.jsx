import { createContext, useContext, useEffect, useState } from 'react';
import { buildSeed, todayStr } from '../data/seed.js';

const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);

const DATA_KEY = 'eals_data_v1';
const USER_KEY = 'eals_user_v1';

const load = (key, fallback) => {
  try {
    const v = JSON.parse(localStorage.getItem(key));
    return v ?? fallback();
  } catch {
    return fallback();
  }
};
const uid = (p) => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);

export const ADMIN_LOGIN = { email: 'admin@company.com', password: 'admin123' };

export function AppProvider({ children }) {
  const [data, setData] = useState(() => load(DATA_KEY, buildSeed));
  const [user, setUser] = useState(() => load(USER_KEY, () => null));
  const [toast, setToast] = useState(null);

  useEffect(() => localStorage.setItem(DATA_KEY, JSON.stringify(data)), [data]);
  useEffect(() => localStorage.setItem(USER_KEY, JSON.stringify(user)), [user]);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  const notify = (msg, type = 'ok') => setToast({ msg, type });

  // returns an error message, or null when login succeeds
  const login = (role, email, password) => {
    const e = email.trim().toLowerCase();
    if (role === 'admin') {
      if (e === ADMIN_LOGIN.email && password === ADMIN_LOGIN.password) {
        setUser({ role: 'admin', name: 'HR Administrator', email: e });
        return null;
      }
      return 'Invalid admin email or password.';
    }
    const emp = data.employees.find((x) => x.email.toLowerCase() === e && x.password === password);
    if (!emp) return 'Invalid employee email or password.';
    setUser({ role: 'employee', empId: emp.id, name: emp.name, email: emp.email });
    return null;
  };
  const logout = () => setUser(null);

  const addEmployee = (emp) => {
    const max = data.employees.reduce((m, x) => Math.max(m, parseInt(x.id.replace('EMP', ''), 10) || 0), 0);
    const id = `EMP${String(max + 1).padStart(3, '0')}`;
    setData((d) => ({ ...d, employees: [...d.employees, { ...emp, id, password: 'emp123' }] }));
    notify(`${emp.name} added as ${id}`);
  };
  const updateEmployee = (id, patch) => {
    setData((d) => ({ ...d, employees: d.employees.map((x) => (x.id === id ? { ...x, ...patch } : x)) }));
    notify('Employee details updated');
  };
  const deleteEmployee = (id) => {
    setData((d) => ({
      employees: d.employees.filter((x) => x.id !== id),
      attendance: d.attendance.filter((a) => a.empId !== id),
      leaves: d.leaves.filter((l) => l.empId !== id),
    }));
    notify('Employee deleted', 'warn');
  };

  const markAttendance = (empId, date, status) => {
    setData((d) => {
      const exists = d.attendance.find((a) => a.empId === empId && a.date === date);
      const attendance = exists
        ? d.attendance.map((a) => (a === exists ? { ...a, status } : a))
        : [...d.attendance, { id: uid('A'), empId, date, status }];
      return { ...d, attendance };
    });
    notify(`Marked ${status} for ${date}`);
  };

  const applyLeave = (leave) => {
    setData((d) => ({ ...d, leaves: [{ id: uid('L'), status: 'Pending', appliedOn: todayStr(), ...leave }, ...d.leaves] }));
    notify('Leave request submitted');
  };
  const decideLeave = (id, status) => {
    setData((d) => ({ ...d, leaves: d.leaves.map((l) => (l.id === id ? { ...l, status } : l)) }));
    notify(`Leave request ${status.toLowerCase()}`, status === 'Approved' ? 'ok' : 'warn');
  };

  const resetDemo = () => {
    setData(buildSeed());
    notify('Demo data restored');
  };

  const value = {
    ...data, user, toast, login, logout,
    addEmployee, updateEmployee, deleteEmployee,
    markAttendance, applyLeave, decideLeave, resetDemo,
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
