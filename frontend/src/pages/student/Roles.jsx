import { useState } from 'react';
import { Check, Search } from 'lucide-react';
import api from '../../services/api';
import useFetch from '../../hooks/useFetch';
import useAction from '../../hooks/useAction';
import { Page, Card, Modal, Empty } from '../../components/ui';

const Chips = ({ title, items = [] }) => items.length > 0 && (
  <>
    <h4>{title}</h4>
    <div className="chips">{items.map((i) => <span key={i}>{i}</span>)}</div>
  </>
);
const Bullets = ({ title, items = [], ordered }) => {
  const List = ordered ? 'ol' : 'ul';
  return items.length > 0 && (
    <>
      <h4>{title}</h4>
      <List className={ordered ? 'numbers' : 'bullets'}>{items.map((i) => <li key={i}>{i}</li>)}</List>
    </>
  );
};

export default function Roles() {
  const roles = useFetch('/roles');
  const profile = useFetch('/students/profile');
  const { busy, run } = useAction();
  const [open, setOpen] = useState(null);
  const [search, setSearch] = useState('');
  const [group, setGroup] = useState('All');
  const current = profile.data?.profile.targetRole?._id;

  const all = roles.data || [];
  const groups = ['All', ...new Set(all.map((r) => r.group))];
  const shown = all.filter((r) => (group === 'All' || r.group === group)
    && [r.title, r.description, ...r.technicalSkills, ...(r.languages || []), ...(r.tools || [])].join(' ').toLowerCase().includes(search.trim().toLowerCase()));

  const select = (role) =>
    run(() => api.post('/goals/select', { jobRole: role._id }), `${role.title} saved as your target role`, () => {
      setOpen(null);
      return profile.reload();
    });

  return (
    <Page title="Explore job roles" subtitle="See what each role expects, then set your target." state={roles}>
      {() => (
        <div className="stack">
          <div className="search">
            <Search size={17} />
            <input placeholder="Search by role, skill or tool" aria-label="Search job roles" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <div className="chips tabs">{groups.map((g) => <button key={g} className={group === g ? 'on' : ''} onClick={() => setGroup(g)}>{g}</button>)}</div>
          {!shown.length && (
            <Card>
              <Empty text={all.length ? 'No roles match your search' : 'No job roles found. Restart the backend to load them.'}>
                <button className="btn ghost" onClick={() => { setSearch(''); setGroup('All'); roles.reload(); }}>{all.length ? 'Clear filters' : 'Try again'}</button>
              </Empty>
            </Card>
          )}
          <div className="grid three">
            {shown.map((r) => (
              <Card key={r._id} className={`hover ${current === r._id ? 'selected' : ''}`} title={r.title} extra={current === r._id && <span className="badge confirmed">Target</span>}>
                <p className="muted">{r.description}</p>
                <div className="chips">{r.technicalSkills.slice(0, 4).map((s) => <span key={s}>{s}</span>)}</div>
                <div className="row">
                  <button className="btn ghost sm" onClick={() => setOpen(r)}>View details</button>
                  {current !== r._id && <button className="btn sm" disabled={busy} onClick={() => select(r)}>Set as Target Role</button>}
                </div>
              </Card>
            ))}
          </div>
          {open && (
            <Modal title={open.title} onClose={() => setOpen(null)}>
              <p>{open.description}</p>
              <Chips title="Required technical skills" items={open.technicalSkills} />
              <Chips title="Recommended programming languages" items={open.languages} />
              <Chips title="Tools and technologies" items={open.tools} />
              <Chips title="Soft skills" items={open.softSkills} />
              <Bullets title="Interview preparation topics" items={open.preparationTopics} />
              <Bullets title="Beginner-friendly roadmap" items={open.roadmap} ordered />
              <Bullets title="Suggested projects" items={open.projects} />
              <Bullets title="Expected competencies" items={open.competencies} />
              <Bullets title="Sample interview questions" items={open.sampleQuestions} />
              <button className="btn lg" disabled={busy || current === open._id} onClick={() => select(open)}>
                {current === open._id ? <><Check size={18} /> This is your target role</> : 'Set as Target Role'}
              </button>
            </Modal>
          )}
        </div>
      )}
    </Page>
  );
}
