import { useEffect, useState } from 'react';
import api from '../../services/api';
import useFetch from '../../hooks/useFetch';
import useAction from '../../hooks/useAction';
import { Page, Card, niceDate, niceTime } from '../../components/ui';

const DAYS = [[1, 'Monday'], [2, 'Tuesday'], [3, 'Wednesday'], [4, 'Thursday'], [5, 'Friday'], [6, 'Saturday']];
const toggle = (list, v) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

export default function Availability() {
  const state = useFetch('/availability');
  const { busy, run } = useAction();
  const [form, setForm] = useState(null);
  const [leave, setLeave] = useState('');

  useEffect(() => {
    if (state.data) setForm({ days: state.data.days, times: state.data.times, leaveDates: state.data.leaveDates });
  }, [state.data]);

  return (
    <Page title="My availability" subtitle="Students can only book the days and times you select." state={{ error: state.error, loading: !form && !state.error }}>
      {() => (
        <form className="stack" onSubmit={(e) => { e.preventDefault(); run(() => api.put('/availability', form), 'Availability saved'); }}>
          <Card title="Working days">
            <div className="row">{DAYS.map(([n, name]) => <label className="pick" key={n}><input type="checkbox" checked={form.days.includes(n)} onChange={() => setForm({ ...form, days: toggle(form.days, n) })} /> {name}</label>)}</div>
          </Card>
          <Card title="Time slots">
            <div className="row">{state.data.allTimes.map((t) => <label className="pick" key={t}><input type="checkbox" checked={form.times.includes(t)} onChange={() => setForm({ ...form, times: toggle(form.times, t) })} /> {niceTime(t)}</label>)}</div>
          </Card>
          <Card title="Leave dates">
            <div className="row">
              <input type="date" className="grow" aria-label="Leave date" value={leave} onChange={(e) => setLeave(e.target.value)} />
              <button type="button" className="btn ghost" disabled={!leave} onClick={() => { setForm({ ...form, leaveDates: [...new Set([...form.leaveDates, leave])].sort() }); setLeave(''); }}>Add leave</button>
            </div>
            <div className="chips">{form.leaveDates.map((d) => <span key={d} className="editable">{niceDate(d)} <button type="button" onClick={() => setForm({ ...form, leaveDates: form.leaveDates.filter((x) => x !== d) })}>Remove</button></span>)}</div>
            <p className="muted small">Existing bookings are not cancelled automatically. Press Save to apply changes.</p>
          </Card>
          <div><button className="btn lg" disabled={busy}>Save availability</button></div>
        </form>
      )}
    </Page>
  );
}
