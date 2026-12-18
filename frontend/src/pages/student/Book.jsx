import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ChevronLeft, ChevronRight } from 'lucide-react';
import api from '../../services/api';
import useFetch from '../../hooks/useFetch';
import useAction from '../../hooks/useAction';
import { Page, Card, Field, Spinner, niceDate, niceTime } from '../../components/ui';

const pad = (n) => String(n).padStart(2, '0');
const parse = (k) => new Date(`${k}T00:00:00`);

// Month calendar. A date can be picked only if the server reports a free slot on it.
function Calendar({ value, onChange, today, dates }) {
  const start = parse(today);
  const keys = Object.keys(dates);
  const last = parse(keys[keys.length - 1]);
  const [month, setMonth] = useState(new Date(start.getFullYear(), start.getMonth(), 1));
  const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const move = (n) => setMonth(new Date(month.getFullYear(), month.getMonth() + n, 1));

  return (
    <div className="calendar">
      <div className="row between">
        <button type="button" className="icon-btn" aria-label="Previous month" disabled={month <= start} onClick={() => move(-1)}><ChevronLeft size={18} /></button>
        <b>{month.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}</b>
        <button type="button" className="icon-btn" aria-label="Next month" disabled={new Date(month.getFullYear(), month.getMonth() + 1, 1) > last} onClick={() => move(1)}><ChevronRight size={18} /></button>
      </div>
      <div className="days">
        {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => <small key={d}>{d}</small>)}
        {Array.from({ length: month.getDay() }, (_, i) => <span key={`b${i}`} />)}
        {Array.from({ length: days }, (_, i) => {
          const k = `${month.getFullYear()}-${pad(month.getMonth() + 1)}-${pad(i + 1)}`;
          return (
            <button type="button" key={k} className={value === k ? 'on' : ''} disabled={!dates[k]} aria-label={k}
              title={dates[k] ? `${dates[k]} open slots` : 'No slots'} onClick={() => onChange(k)}>{i + 1}</button>
          );
        })}
      </div>
    </div>
  );
}

function Slots({ date, picked, onPick, version }) {
  const { data, loading, error } = useFetch(`/bookings/slots?date=${date}&v=${version}`);
  if (loading) return <Spinner />;
  if (error) return <div className="alert">{error}</div>;
  return (
    <>
    {!data.some((s) => s.officers.length) && <div className="note">No free slots on this date. Please pick another day.</div>}
    <div className="slots">
      {data.map((s) => (
        <button type="button" key={s.time} disabled={!s.officers.length} className={picked?.time === s.time ? 'on' : ''} onClick={() => onPick(s)}>
          <b>{niceTime(s.time)}</b>
          <small>{s.officers.length ? `${s.officers.length} interviewer${s.officers.length > 1 ? 's' : ''}` : s.reason}</small>
        </button>
      ))}
    </div>
    </>
  );
}

export default function Book() {
  const categories = useFetch('/categories?kind=interview');
  const calendar = useFetch('/bookings/dates');
  const roles = useFetch('/roles');
  const profile = useFetch('/students/profile');
  const { busy, run } = useAction();
  const [form, setForm] = useState({ category: '', jobRole: '', date: '', officer: '', notes: '' });
  const [slot, setSlot] = useState(null);
  const [version, setVersion] = useState(0);
  const [confirmation, setConfirmation] = useState(null);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const jobRole = form.jobRole || profile.data?.profile.targetRole?._id || '';
  const ready = form.category && jobRole && form.date && slot && form.officer;

  const submit = async (e) => {
    e.preventDefault();
    const ok = await run(() => api.post('/bookings', { ...form, jobRole, time: slot.time }), 'Interview booked', (data) => {
      setConfirmation(data);
      setVersion((v) => v + 1);
      return calendar.reload();
    });
    // Reload slots if someone else took this one
    if (!ok) { setSlot(null); setVersion((v) => v + 1); calendar.reload(); }
  };

  if (confirmation) {
    return (
      <Page title="Booking confirmation">
        <Card className="confirm">
          <CheckCircle2 size={52} className="ok" />
          <h2>Your interview request has been saved</h2>
          <p className="muted">Status: <b>Pending</b>. It becomes Confirmed once the interviewer accepts it.</p>
          <dl>
            <dt>Category</dt><dd>{confirmation.category.name}</dd>
            <dt>Job role</dt><dd>{confirmation.jobRole.title}</dd>
            <dt>When</dt><dd>{niceDate(confirmation.date)}, {niceTime(confirmation.time)}</dd>
            <dt>Interviewer</dt><dd>{confirmation.officer.name}</dd>
            <dt>Reference</dt><dd>{confirmation._id.slice(-8).toUpperCase()}</dd>
          </dl>
          <div className="row center">
            <Link className="btn" to="/student/interviews">View my interviews</Link>
            <button className="btn ghost" onClick={() => { setConfirmation(null); setSlot(null); setForm({ ...form, date: '', officer: '', notes: '' }); }}>Book another</button>
          </div>
        </Card>
      </Page>
    );
  }

  const state = { loading: categories.loading || roles.loading || profile.loading || calendar.loading, error: categories.error || roles.error || profile.error || calendar.error };
  return (
    <Page title="Book a mock interview" subtitle="Choose what to be interviewed on, then pick a date and time." state={state}>
      {() => (
        <form onSubmit={submit} className="grid two">
          <Card title="1. Interview details">
            <div className="stack">
              <Field label="Category">
                <select value={form.category} onChange={set('category')} required>
                  <option value="">Select a category</option>
                  {categories.data.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
                </select>
              </Field>
              <Field label="Job role">
                <select value={jobRole} onChange={set('jobRole')} required>
                  <option value="">Select a job role</option>
                  {roles.data.map((r) => <option key={r._id} value={r._id}>{r.title}</option>)}
                </select>
              </Field>
              <Calendar value={form.date} today={calendar.data.today} dates={calendar.data.dates} onChange={(date) => { setForm({ ...form, date, officer: '' }); setSlot(null); }} />
              {!calendar.data.interviewers && <div className="alert">No interviewer accounts are active. Ask the admin to add one.</div>}
            </div>
          </Card>
          <Card title="2. Time and interviewer">
            <div className="stack">
              {form.date ? (
                <>
                  <b>{niceDate(form.date)}</b>
                  <Slots date={form.date} version={version} picked={slot} onPick={(s) => { setSlot(s); setForm({ ...form, officer: s.officers[0].id }); }} />
                </>
              ) : <p className="muted">Select a date on the calendar to see free slots.</p>}
              {slot && (
                <Field label="Interviewer">
                  <select value={form.officer} onChange={set('officer')}>
                    {slot.officers.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
                  </select>
                </Field>
              )}
              <Field label="Notes for the interviewer (optional)"><textarea rows="3" maxLength="500" value={form.notes} onChange={set('notes')} /></Field>
              <button className="btn lg" disabled={!ready || busy}>{busy ? 'Booking…' : 'Submit booking'}</button>
            </div>
          </Card>
        </form>
      )}
    </Page>
  );
}
