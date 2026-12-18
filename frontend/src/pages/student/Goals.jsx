import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Target, CheckCircle2, Clock, Trash2, Pencil } from 'lucide-react';
import api from '../../services/api';
import useFetch from '../../hooks/useFetch';
import useAction from '../../hooks/useAction';
import { Page, Card, Modal, Field, Progress, Empty, Stat, Badge, niceDate } from '../../components/ui';

const BADGE = { High: 'hard', Medium: 'medium', Low: 'easy' };
const daysLeft = (date) => Math.ceil((new Date(date) - new Date(new Date().toDateString())) / 864e5);

function GoalForm({ goal, roles, onClose, onSaved }) {
  const { busy, run } = useAction();
  const [form, setForm] = useState({
    title: goal?.title || '', description: goal?.description || '', jobRole: goal?.jobRole?._id || '',
    targetDate: goal?.targetDate?.slice(0, 10) || '', priority: goal?.priority || 'Medium',
    skills: (goal?.skills || []).map((s) => s.name).join(', '),
  });
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = (e) => {
    e.preventDefault();
    const names = [...new Set(form.skills.split(',').map((s) => s.trim()).filter(Boolean))];
    // keep the tick on skills that were already marked as developed
    const skills = names.map((name) => ({ name, done: goal?.skills.find((s) => s.name === name)?.done || false }));
    run(() => (goal ? api.put(`/goals/${goal._id}`, { ...form, skills }) : api.post('/goals', { ...form, skills })),
      goal ? 'Goal updated' : 'Goal created', onSaved);
  };

  return (
    <Modal title={goal ? 'Edit goal' : 'New career goal'} onClose={onClose}>
      <form className="stack" onSubmit={submit}>
        <Field label="Goal title"><input value={form.title} onChange={set('title')} maxLength="120" required /></Field>
        <Field label="Description"><textarea rows="3" maxLength="500" value={form.description} onChange={set('description')} /></Field>
        <div className="form-grid">
          <Field label="Target job role">
            <select value={form.jobRole} onChange={set('jobRole')}>
              <option value="">Not linked to a role</option>
              {roles.map((r) => <option key={r._id} value={r._id}>{r.title}</option>)}
            </select>
          </Field>
          <Field label="Priority"><select value={form.priority} onChange={set('priority')}><option>High</option><option>Medium</option><option>Low</option></select></Field>
          <Field label="Target completion date"><input type="date" value={form.targetDate} onChange={set('targetDate')} /></Field>
          <Field label="Required skills (comma separated)"><input value={form.skills} onChange={set('skills')} placeholder="SQL, Git, React" /></Field>
        </div>
        <button className="btn lg" disabled={busy}>Save goal</button>
      </form>
    </Modal>
  );
}

function GoalCard({ goal, onEdit, reload }) {
  const { busy, run } = useAction();
  const [value, setValue] = useState(null); // slider position while dragging
  const update = (body, message) => run(() => api.put(`/goals/${goal._id}`, body), message, reload);
  const tick = (list, i) => update({ [list]: goal[list].map((x, j) => (j === i ? { ...x, done: !x.done } : x)) }, 'Progress updated');
  const manual = !goal.skills.length && !goal.milestones.length;
  const saveSlider = () => { if (value !== null) update({ progress: value }, 'Progress updated'); };
  const left = goal.targetDate && daysLeft(goal.targetDate);

  return (
    <Card title={goal.title} extra={<span className={`badge ${BADGE[goal.priority]}`}>{goal.priority}</span>}>
      {goal.description && <p className="muted">{goal.description}</p>}
      <div className="small muted">
        {goal.jobRole?.title || 'No linked role'}
        {goal.targetDate && ` · Due ${niceDate(goal.targetDate.slice(0, 10))}`}
        {goal.targetDate && !goal.completed && (left < 0 ? ' · Overdue' : ` · ${left} days left`)}
      </div>
      <Progress label="Progress" value={value ?? goal.progress} />
      {manual && !goal.completed && (
        <input type="range" min="0" max="100" step="5" aria-label="Set progress" value={value ?? goal.progress}
          onChange={(e) => setValue(Number(e.target.value))} onPointerUp={saveSlider} onKeyUp={saveSlider} />
      )}
      {['skills', 'milestones'].map((list) => goal[list].length > 0 && (
        <div key={list}>
          <h4>{list === 'skills' ? 'Required skills' : 'Milestones'}</h4>
          {goal[list].map((item, i) => (
            <label className="check line" key={item._id}>
              <input type="checkbox" checked={item.done} disabled={busy || goal.completed} onChange={() => tick(list, i)} />
              <span className={item.done ? 'done' : ''}>{item.name || item.text}</span>
            </label>
          ))}
        </div>
      ))}
      <div className="row">
        <button className="btn sm" disabled={busy} onClick={() => update({ completed: !goal.completed }, goal.completed ? 'Goal reopened' : 'Goal completed')}>
          {goal.completed ? 'Reopen' : 'Mark as completed'}
        </button>
        <button className="btn sm ghost" onClick={onEdit}><Pencil size={14} /> Edit</button>
        <button className="btn sm danger" disabled={busy} onClick={() => window.confirm(`Delete "${goal.title}"?`) && run(() => api.delete(`/goals/${goal._id}`), 'Goal deleted', reload)}>
          <Trash2 size={14} /> Delete
        </button>
      </div>
    </Card>
  );
}

export default function Goals() {
  const state = useFetch('/goals');
  const roles = useFetch('/roles');
  const [tab, setTab] = useState('Active');
  const [form, setForm] = useState(undefined); // undefined = closed, null = new goal

  const goals = state.data || [];
  const active = goals.filter((g) => !g.completed);
  const completed = goals.filter((g) => g.completed);
  const shown = tab === 'Active' ? active : completed;
  const overall = goals.length ? Math.round(goals.reduce((a, g) => a + g.progress, 0) / goals.length) : 0;
  const deadlines = active.filter((g) => g.targetDate).sort((a, b) => a.targetDate.localeCompare(b.targetDate)).slice(0, 4);
  const skills = [...new Set(active.flatMap((g) => g.skills.filter((s) => !s.done).map((s) => s.name)))];

  return (
    <Page title="Career goals" subtitle="Plan the steps towards your target role." state={state}
      action={<div className="row"><Link className="btn ghost" to="/student/roles">Choose target role</Link><button className="btn" onClick={() => setForm(null)}>New goal</button></div>}>
      {() => (
        <div className="stack">
          <div className="grid four">
            <Stat icon={Target} label="Active goals" value={active.length} />
            <Stat icon={CheckCircle2} label="Completed goals" value={completed.length} tone="green" />
            <Stat icon={Clock} label="Overall progress" value={`${overall}%`} tone="violet" />
            <Stat icon={Clock} label="Overdue" value={active.filter((g) => g.targetDate && daysLeft(g.targetDate) < 0).length} tone="amber" />
          </div>
          <div className="grid two">
            <Card title="Upcoming deadlines">
              {deadlines.length ? deadlines.map((g) => (
                <div className="list-item" key={g._id}><div><b>{g.title}</b><div className="muted small">{niceDate(g.targetDate.slice(0, 10))}</div></div><Badge>{`${g.progress}%`}</Badge></div>
              )) : <Empty text="Add a target date to a goal to see it here" />}
            </Card>
            <Card title="Skills yet to be developed">
              {skills.length ? <div className="chips">{skills.map((s) => <span key={s}>{s}</span>)}</div> : <Empty text="No pending skills" />}
            </Card>
          </div>
          <div className="chips tabs">
            <button className={tab === 'Active' ? 'on' : ''} onClick={() => setTab('Active')}>Active ({active.length})</button>
            <button className={tab === 'Completed' ? 'on' : ''} onClick={() => setTab('Completed')}>Completed ({completed.length})</button>
          </div>
          {shown.length ? (
            <div className="grid two">{shown.map((g) => <GoalCard key={g._id} goal={g} reload={state.reload} onEdit={() => setForm(g)} />)}</div>
          ) : (
            <Card><Empty text={tab === 'Active' ? 'No active goals yet' : 'No completed goals yet'}>{tab === 'Active' && <button className="btn" onClick={() => setForm(null)}>Create a goal</button>}</Empty></Card>
          )}
          {form !== undefined && <GoalForm goal={form} roles={roles.data || []} onClose={() => setForm(undefined)} onSaved={() => { setForm(undefined); return state.reload(); }} />}
        </div>
      )}
    </Page>
  );
}
