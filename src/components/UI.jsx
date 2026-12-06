import { Icon } from './Icons.jsx';

export const initials = (name = '') => name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();

export function StatCard({ label, value, icon, tone = '' }) {
  return (
    <div className={`card stat ${tone}`}>
      <div className="ico"><Icon name={icon} /></div>
      <div><b>{value}</b><span>{label}</span></div>
    </div>
  );
}

export const Badge = ({ children }) => <span className={`badge ${children}`}>{children}</span>;

export function PageHead({ title, subtitle, children }) {
  return (
    <div className="page-head">
      <div><h1>{title}</h1>{subtitle && <p>{subtitle}</p>}</div>
      <div>{children}</div>
    </div>
  );
}

export function Modal({ title, onClose, children }) {
  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={title}>
        <h2>{title}</h2>
        {children}
      </div>
    </div>
  );
}

export function BarChart({ data, color }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <div className="bars">
      {data.map((d) => (
        <div className="bar-col" key={d.label} title={`${d.label}: ${d.value}`}>
          <span className="v">{d.value}</span>
          <div className="b" style={{ height: `${(d.value / max) * 78}%`, minHeight: 3, background: color }} />
          <span className="l">{d.label}</span>
        </div>
      ))}
    </div>
  );
}

// Simple SVG donut chart. items: [{label, value, color}]
export function Donut({ items }) {
  const total = items.reduce((s, i) => s + i.value, 0);
  const r = 52, c = 2 * Math.PI * r;
  let offset = 0;
  return (
    <div className="donut-row">
      <svg width="140" height="140" viewBox="0 0 140 140" role="img" aria-label="Leave summary chart">
        <circle cx="70" cy="70" r={r} fill="none" stroke="#e8ecf4" strokeWidth="18" />
        {total > 0 && items.map((i) => {
          const len = (i.value / total) * c;
          const el = <circle key={i.label} cx="70" cy="70" r={r} fill="none" stroke={i.color} strokeWidth="18"
            strokeDasharray={`${len} ${c - len}`} strokeDashoffset={-offset} transform="rotate(-90 70 70)" />;
          offset += len;
          return el;
        })}
        <text x="70" y="68" textAnchor="middle" fontSize="26" fontWeight="700" fill="#0f2547">{total}</text>
        <text x="70" y="86" textAnchor="middle" fontSize="11" fill="#64708a">requests</text>
      </svg>
      <div className="legend">
        {items.map((i) => <div key={i.label}><i style={{ background: i.color }} />{i.label}: <b>{i.value}</b></div>)}
      </div>
    </div>
  );
}
