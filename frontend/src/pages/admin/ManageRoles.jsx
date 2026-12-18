import { useState } from 'react';
import api from '../../services/api';
import useFetch from '../../hooks/useFetch';
import useAction from '../../hooks/useAction';
import { Page, Card, Modal, Field } from '../../components/ui';

const LISTS = {
  technicalSkills: 'Technical skills', languages: 'Programming languages', tools: 'Tools and technologies', softSkills: 'Soft skills',
  preparationTopics: 'Preparation topics', roadmap: 'Learning roadmap', projects: 'Suggested projects', competencies: 'Expected competencies', sampleQuestions: 'Sample questions',
};
const GROUPS = ['Software Development', 'Data and AI', 'Cloud and Security', 'Design and Product'];

export default function ManageRoles() {
  const state = useFetch('/roles');
  const { busy, run } = useAction();
  const [form, setForm] = useState(null);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  // Lists are edited as one item per line
  const edit = (r) => setForm({
    _id: r?._id, title: r?.title || '', group: r?.group || GROUPS[0], description: r?.description || '',
    ...Object.fromEntries(Object.keys(LISTS).map((k) => [k, (r?.[k] || []).join('\n')])),
  });
  const submit = (e) => {
    e.preventDefault();
    const body = { ...form };
    Object.keys(LISTS).forEach((k) => (body[k] = form[k].split('\n').map((s) => s.trim()).filter(Boolean)));
    run(() => (form._id ? api.put(`/roles/${form._id}`, body) : api.post('/roles', body)), 'Job role saved', () => { setForm(null); return state.reload(); });
  };
  const remove = (r) => {
    if (window.confirm(`Delete ${r.title}?`)) run(() => api.delete(`/roles/${r._id}`), 'Job role deleted', state.reload);
  };

  return (
    <Page title="Job role management" state={state} action={<button className="btn" onClick={() => edit()}>Add job role</button>}>
      {() => (
        <>
          <div className="grid three">
            {state.data.map((r) => (
              <Card key={r._id} title={r.title} className="hover">
                <p className="muted">{r.description}</p>
                <div className="chips">{r.technicalSkills.map((s) => <span key={s}>{s}</span>)}</div>
                <div className="row">
                  <button className="btn sm ghost" onClick={() => edit(r)}>Edit</button>
                  <button className="btn sm danger" onClick={() => remove(r)}>Delete</button>
                </div>
              </Card>
            ))}
          </div>
          {form && (
            <Modal title={form._id ? 'Edit job role' : 'New job role'} onClose={() => setForm(null)}>
              <form onSubmit={submit} className="stack">
                <Field label="Title"><input value={form.title} onChange={set('title')} required /></Field>
                <Field label="Category"><select value={form.group} onChange={set('group')}>{GROUPS.map((g) => <option key={g}>{g}</option>)}</select></Field>
                <Field label="Description"><textarea rows="2" value={form.description} onChange={set('description')} required /></Field>
                {Object.entries(LISTS).map(([k, label]) => (
                  <Field key={k} label={`${label} (one per line)`}><textarea rows="3" value={form[k]} onChange={set(k)} /></Field>
                ))}
                <button className="btn lg" disabled={busy}>Save</button>
              </form>
            </Modal>
          )}
        </>
      )}
    </Page>
  );
}
