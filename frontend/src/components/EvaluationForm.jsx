import { useState } from 'react';
import api from '../services/api';
import useAction from '../hooks/useAction';
import { Card, Field, Ring } from './ui';

export default function EvaluationForm({ bookingId, rubric, onSaved }) {
  const { busy, run } = useAction();
  const [scores, setScores] = useState({});
  const [text, setText] = useState({ comments: '', strengths: '', improvements: '', recommendations: '' });

  const total = rubric.reduce((sum, r) => sum + (Number(scores[r.key]) || 0), 0);
  const max = rubric.reduce((sum, r) => sum + r.max, 0);
  const set = (k) => (e) => setText({ ...text, [k]: e.target.value });

  const submit = (e) => {
    e.preventDefault();
    if (!window.confirm(`Submit evaluation with ${total}/${max}? It cannot be edited later.`)) return;
    run(() => api.post(`/bookings/${bookingId}/evaluation`, { scores, ...text }), 'Evaluation submitted. Interview marked completed.', onSaved);
  };

  return (
    <Card title="Evaluate this interview">
      <form onSubmit={submit} className="stack">
        <div className="row wrap-gap">
          <div className="grow form-grid">
            {rubric.map((r) => (
              <Field key={r.key} label={`${r.label} (out of ${r.max})`}>
                <input type="number" min="0" max={r.max} required value={scores[r.key] ?? ''} onChange={(e) => setScores({ ...scores, [r.key]: e.target.value })} />
              </Field>
            ))}
          </div>
          <div className="total">
            <Ring value={Math.min(100, Math.round((total / max) * 100))} label="Percentage" />
            <b>Total: {total} / {max}</b>
          </div>
        </div>
        <Field label="Comments"><textarea rows="3" required value={text.comments} onChange={set('comments')} /></Field>
        <div className="form-grid">
          <Field label="Strengths"><textarea rows="3" required value={text.strengths} onChange={set('strengths')} /></Field>
          <Field label="Areas of improvement"><textarea rows="3" required value={text.improvements} onChange={set('improvements')} /></Field>
        </div>
        <Field label="Recommendations"><textarea rows="2" value={text.recommendations} onChange={set('recommendations')} /></Field>
        <div><button className="btn lg" disabled={busy}>Submit evaluation</button></div>
      </form>
    </Card>
  );
}
