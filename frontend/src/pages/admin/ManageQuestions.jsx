import { useState } from 'react';
import api from '../../services/api';
import useFetch from '../../hooks/useFetch';
import useAction from '../../hooks/useAction';
import { Page, Card, Modal, Field, Badge, Empty } from '../../components/ui';

export default function ManageQuestions() {
  const questions = useFetch('/questions');
  const categories = useFetch('/categories');
  const roles = useFetch('/roles');
  const questionCats = (categories.data || []).filter((x) => x.kind === 'question');
  const { busy, run } = useAction();
  const [filter, setFilter] = useState({ category: '', search: '' });
  const [q, setQ] = useState(null); // question form
  const [c, setC] = useState(null); // category form

  const reload = () => Promise.all([questions.reload(), categories.reload()]);
  const save = (url, form, message, close) => (e) => {
    e.preventDefault();
    const body = url === '/questions'
      ? { ...form, tags: String(form.tags).split(',').map((t) => t.trim()).filter(Boolean) }
      : form;
    run(() => (form._id ? api.put(`${url}/${form._id}`, body) : api.post(url, body)), message, () => { close(null); return reload(); });
  };
  const remove = (url, message) => {
    if (window.confirm('Delete this item?')) run(() => api.delete(url), message, reload);
  };
  const rows = (questions.data || []).filter((x) =>
    (!filter.category || x.category?._id === filter.category) && x.text.toLowerCase().includes(filter.search.toLowerCase()));
  const state = { loading: questions.loading || categories.loading, error: questions.error || categories.error };

  return (
    <Page title="Question bank management" state={state}
      action={<button className="btn" onClick={() => setQ({ category: '', difficulty: 'Easy', text: '', hint: '', topic: '', answer: '', roles: [], tags: '' })}>Add question</button>}>
      {() => (
        <div className="stack">
          <Card title="Question and interview categories" extra={<button className="btn sm ghost" onClick={() => setC({ name: '', description: '', kind: 'question' })}>Add category</button>}>
            <div className="chips">
              {categories.data.map((x) => (
                <span key={x._id} className="editable">
                  {x.name}{x.kind === 'interview' && ' (interview type)'}
                  <button onClick={() => setC(x)}>Edit</button>
                  <button onClick={() => remove(`/categories/${x._id}`, 'Category deleted')}>Delete</button>
                </span>
              ))}
            </div>
          </Card>
          <div className="row">
            <select value={filter.category} aria-label="Category" onChange={(e) => setFilter({ ...filter, category: e.target.value })}>
              <option value="">All categories</option>
              {questionCats.map((x) => <option key={x._id} value={x._id}>{x.name}</option>)}
            </select>
            <input className="grow" placeholder="Search questions" value={filter.search} onChange={(e) => setFilter({ ...filter, search: e.target.value })} />
          </div>
          <Card title={`${rows.length} questions`}>
            {!rows.length && <Empty text="No questions found" />}
            {rows.map((x) => (
              <div className="list-item" key={x._id}>
                <div className="grow"><b>{x.text}</b><div className="muted small">{x.category?.name}</div></div>
                <Badge>{x.difficulty}</Badge>
                <button className="btn sm ghost" onClick={() => setQ({ ...x, category: x.category._id, roles: x.roles.map((r) => r._id), tags: x.tags.join(', ') })}>Edit</button>
                <button className="btn sm danger" onClick={() => remove(`/questions/${x._id}`, 'Question deleted')}>Delete</button>
              </div>
            ))}
          </Card>

          {q && (
            <Modal title={q._id ? 'Edit question' : 'New question'} onClose={() => setQ(null)}>
              <form className="stack" onSubmit={save('/questions', q, 'Question saved', setQ)}>
                <Field label="Category">
                  <select value={q.category} onChange={(e) => setQ({ ...q, category: e.target.value })} required>
                    <option value="">Select</option>
                    {questionCats.map((x) => <option key={x._id} value={x._id}>{x.name}</option>)}
                  </select>
                </Field>
                <Field label="Difficulty">
                  <select value={q.difficulty} onChange={(e) => setQ({ ...q, difficulty: e.target.value })}><option>Easy</option><option>Medium</option><option>Hard</option></select>
                </Field>
                <Field label="Question"><textarea rows="3" value={q.text} onChange={(e) => setQ({ ...q, text: e.target.value })} required /></Field>
                <Field label="Topic"><input value={q.topic} onChange={(e) => setQ({ ...q, topic: e.target.value })} /></Field>
                <Field label="Answer or explanation"><textarea rows="3" value={q.answer} onChange={(e) => setQ({ ...q, answer: e.target.value })} /></Field>
                <Field label="Relevant job roles (hold Ctrl to pick several)">
                  <select multiple size="5" value={q.roles} onChange={(e) => setQ({ ...q, roles: [...e.target.selectedOptions].map((o) => o.value) })}>
                    {(roles.data || []).map((r) => <option key={r._id} value={r._id}>{r.title}</option>)}
                  </select>
                </Field>
                <Field label="Tags (comma separated)"><input value={q.tags} onChange={(e) => setQ({ ...q, tags: e.target.value })} /></Field>
                <Field label="Hint"><input value={q.hint} onChange={(e) => setQ({ ...q, hint: e.target.value })} /></Field>
                <button className="btn lg" disabled={busy}>Save</button>
              </form>
            </Modal>
          )}
          {c && (
            <Modal title={c._id ? 'Edit category' : 'New category'} onClose={() => setC(null)}>
              <form className="stack" onSubmit={save('/categories', c, 'Category saved', setC)}>
                {!c._id && <Field label="Used for"><select value={c.kind} onChange={(e) => setC({ ...c, kind: e.target.value })}><option value="question">Question bank</option><option value="interview">Interview booking</option></select></Field>}
                <Field label="Name"><input value={c.name} onChange={(e) => setC({ ...c, name: e.target.value })} required /></Field>
                <Field label="Description"><input value={c.description} onChange={(e) => setC({ ...c, description: e.target.value })} /></Field>
                <button className="btn lg" disabled={busy}>Save</button>
              </form>
            </Modal>
          )}
        </div>
      )}
    </Page>
  );
}
