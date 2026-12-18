// Small reusable building blocks
import { useEffect } from 'react';
import { X, Inbox } from 'lucide-react';

export const Spinner = () => <div className="spinner" aria-label="Loading" />;

export function Page({ title, subtitle, action, state, children }) {
  return (
    <>
      <header className="page-head">
        <div>
          <h1>{title}</h1>
          {subtitle && <p className="muted">{subtitle}</p>}
        </div>
        {action}
      </header>
      {state?.error ? <div className="alert">{state.error}</div> : state?.loading ? <Spinner /> : typeof children === 'function' ? children() : children}
    </>
  );
}

export function Card({ title, extra, className = '', children }) {
  return (
    <section className={`card ${className}`}>
      {(title || extra) && (
        <div className="card-head">
          <h3>{title}</h3>
          {extra}
        </div>
      )}
      {children}
    </section>
  );
}

export const Stat = ({ icon: Icon, label, value, tone = 'blue' }) => (
  <div className="card stat">
    <span className={`stat-icon ${tone}`}><Icon size={22} /></span>
    <div>
      <div className="stat-value">{value}</div>
      <div className="muted small">{label}</div>
    </div>
  </div>
);

export const Badge = ({ children }) => <span className={`badge ${String(children).toLowerCase()}`}>{children}</span>;

export const Progress = ({ label, value, note }) => (
  <div className="progress">
    <div className="row between small">
      <span>{label}</span>
      <b>{note ?? `${value}%`}</b>
    </div>
    <div className="track"><i style={{ width: `${Math.min(100, value)}%` }} /></div>
  </div>
);

export function Ring({ value, label, size = 150 }) {
  const r = 52;
  const c = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" className="ring" role="img" aria-label={`${label}: ${value}%`}>
      <circle cx="60" cy="60" r={r} />
      <circle cx="60" cy="60" r={r} className="value" strokeDasharray={c} strokeDashoffset={c * (1 - value / 100)} transform="rotate(-90 60 60)" />
      <text x="60" y="62" className="big">{value}%</text>
      <text x="60" y="80" className="tiny">{label}</text>
    </svg>
  );
}

export const Empty = ({ text, children }) => (
  <div className="empty">
    <Inbox size={30} />
    <p>{text}</p>
    {children}
  </div>
);

export function Modal({ title, onClose, children }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={title}>
        <div className="card-head">
          <h3>{title}</h3>
          <button className="icon-btn" onClick={onClose} aria-label="Close"><X size={18} /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

export const Field = ({ label, children, wide }) => (
  <label className={`field ${wide ? 'wide' : ''}`}>
    <span>{label}</span>
    {children}
  </label>
);

export const niceDate = (d) =>
  new Date(d.length === 10 ? `${d}T12:00:00` : d).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
export const niceTime = (t) => new Date(`2000-01-01T${t}`).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });
