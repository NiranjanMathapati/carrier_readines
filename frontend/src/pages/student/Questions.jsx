import { useEffect, useState } from 'react';
import { Search, CheckCircle2, Circle, Lightbulb, Bookmark } from 'lucide-react';
import api from '../../services/api';
import useFetch from '../../hooks/useFetch';
import useAction from '../../hooks/useAction';
import { Page, Card, Modal, Badge, Empty, Progress, Spinner } from '../../components/ui';

const VIEWS = { '': 'All questions', recommended: 'Recommended for my role', saved: 'Bookmarked', completed: 'Completed' };
const EMPTY = { category: '', difficulty: '', search: '', view: '' };

export default function Questions() {
  const categories = useFetch('/categories?kind=question');
  const all = useFetch('/questions'); // for the overall totals
  const [filters, setFilters] = useState(EMPTY);
  const [search, setSearch] = useState('');
  const query = new URLSearchParams(Object.entries(filters).filter(([, v]) => v)).toString();
  const list = useFetch(`/questions?${query}`);
  const { busy, run } = useAction();
  const [open, setOpen] = useState(null);
  const [answer, setAnswer] = useState('');
  const [reveal, setReveal] = useState(false);

  // Wait until typing stops before searching
  useEffect(() => {
    const t = setTimeout(() => setFilters((f) => ({ ...f, search })), 300);
    return () => clearTimeout(t);
  }, [search]);

  const view = (q) => { setOpen(q); setAnswer(q.myAnswer); setReveal(false); };
  const save = (q, body, message) =>
    run(() => api.put(`/questions/${q._id}/answer`, body), message, () => {
      setOpen((o) => o && { ...o, ...body, myAnswer: body.answer ?? o.myAnswer });
      return Promise.all([list.reload(), all.reload()]);
    });

  const items = list.data || [];
  const total = all.data?.length || 0;
  const done = all.data?.filter((q) => q.completed).length || 0;
  const reset = () => { setFilters(EMPTY); setSearch(''); };

  return (
    <Page title="Interview question bank" subtitle="Practise, bookmark, check the answers and mark questions complete." state={categories}>
      {() => (
        <div className="stack">
          <Card>
            <Progress label={`${total} questions · ${done} completed · ${total - done} remaining`} value={total ? (done / total) * 100 : 0} note={`${total ? Math.round((done / total) * 100) : 0}%`} />
          </Card>
          <div className="chips tabs">{Object.entries(VIEWS).map(([k, label]) => <button key={k} className={filters.view === k ? 'on' : ''} onClick={() => setFilters({ ...filters, view: k })}>{label}</button>)}</div>
          <div className="row">
            <div className="search grow">
              <Search size={17} />
              <input placeholder="Search questions, topics or tags" aria-label="Search questions" value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
            <select aria-label="Category" value={filters.category} onChange={(e) => setFilters({ ...filters, category: e.target.value })}>
              <option value="">All categories</option>
              {categories.data.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
            <select aria-label="Difficulty" value={filters.difficulty} onChange={(e) => setFilters({ ...filters, difficulty: e.target.value })}>
              <option value="">All difficulties</option>
              <option>Easy</option><option>Medium</option><option>Hard</option>
            </select>
          </div>
          {list.loading ? <Spinner /> : list.error ? <div className="alert">{list.error}</div> : (
            <Card title={`${items.length} shown`}>
              {items.length === 0 && (
                <Empty text={filters.view === 'recommended' ? 'Choose a target role to get recommended questions, or clear the other filters.' : 'No questions match these filters'}>
                  <button className="btn ghost" onClick={reset}>Clear filters</button>
                </Empty>
              )}
              {items.map((q) => (
                <div className="q-row" key={q._id}>
                  <button className="list-item" onClick={() => view(q)}>
                    {q.completed ? <CheckCircle2 className="ok" size={20} aria-label="Completed" /> : <Circle className="faint" size={20} aria-label="Not completed" />}
                    <div className="grow">
                      <b>{q.text}</b>
                      <div className="muted small">{q.category?.name} · {q.topic}{q.myAnswer && ' · your answer saved'}</div>
                    </div>
                    <Badge>{q.difficulty}</Badge>
                  </button>
                  <button className="icon-btn" disabled={busy} aria-pressed={q.bookmarked} aria-label={q.bookmarked ? 'Remove bookmark' : 'Bookmark'}
                    onClick={() => save(q, { bookmarked: !q.bookmarked }, q.bookmarked ? 'Bookmark removed' : 'Question bookmarked')}>
                    <Bookmark size={19} className={q.bookmarked ? 'marked' : 'faint'} />
                  </button>
                </div>
              ))}
            </Card>
          )}
          {open && (
            <Modal title={`${open.category?.name} · ${open.difficulty}`} onClose={() => setOpen(null)}>
              <p className="question">{open.text}</p>
              <div className="small muted">Topic: {open.topic || 'General'}{open.roles?.length > 0 && ` · Relevant for ${open.roles.map((r) => r.title).join(', ')}`}</div>
              <textarea rows="6" maxLength="5000" placeholder="Write your answer in your own words" aria-label="Your answer" value={answer} onChange={(e) => setAnswer(e.target.value)} />
              {reveal
                ? <div className="note"><Lightbulb size={17} /> {open.answer || open.hint || 'No explanation added yet.'}</div>
                : <button className="link" onClick={() => setReveal(true)}>Show answer and explanation</button>}
              <div className="row">
                <button className="btn" disabled={busy} onClick={() => save(open, { answer }, 'Answer saved')}>Save my answer</button>
                <button className="btn ghost" disabled={busy} onClick={() => save(open, { completed: !open.completed }, open.completed ? 'Marked as not completed' : 'Marked as completed')}>
                  {open.completed ? 'Mark as not completed' : 'Mark as completed'}
                </button>
                <button className="btn ghost" disabled={busy} onClick={() => save(open, { bookmarked: !open.bookmarked }, open.bookmarked ? 'Bookmark removed' : 'Question bookmarked')}>
                  {open.bookmarked ? 'Remove bookmark' : 'Bookmark'}
                </button>
              </div>
            </Modal>
          )}
        </div>
      )}
    </Page>
  );
}
