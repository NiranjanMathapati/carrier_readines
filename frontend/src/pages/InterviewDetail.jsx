import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Video, MapPin } from 'lucide-react';
import api from '../services/api';
import useFetch from '../hooks/useFetch';
import useAction from '../hooks/useAction';
import { useAuth } from '../context/AuthContext';
import { Page, Card, Badge, Field, niceDate, niceTime } from '../components/ui';
import EvaluationForm from '../components/EvaluationForm';
import EvaluationView from '../components/EvaluationView';

const isLink = (s) => /^https?:\/\//i.test(s);

export default function InterviewDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const state = useFetch(`/bookings/${id}`);
  const { busy, run } = useAction();
  const [meeting, setMeeting] = useState(null);

  const { booking: b, evaluation, rubric } = state.data || {};
  const officer = user.role === 'officer';
  const open = b && ['Pending', 'Confirmed'].includes(b.status);

  const confirm = (e) => {
    e.preventDefault();
    run(() => api.put(`/bookings/${id}/confirm`, { meetingInfo: meeting ?? b.meetingInfo }), 'Interview confirmed', state.reload);
  };
  const cancel = () => {
    if (window.confirm('Cancel this interview?')) run(() => api.put(`/bookings/${id}/cancel`), 'Interview cancelled', state.reload);
  };

  return (
    <Page title={evaluation ? 'Interview feedback' : 'Interview details'} state={state}
      action={<Link className="btn ghost" to={`/${user.role}/interviews`}>Back to interviews</Link>}>
      {() => (
        <div className="stack">
          <Card title={`${b.category.name} interview`} extra={<Badge>{b.status}</Badge>}>
            <dl>
              <dt>Student</dt>
              <dd>{user.role === 'student' ? b.student.name : <Link to={`/${user.role}/students/${b.student._id}`}>{b.student.name} (view profile)</Link>}</dd>
              <dt>Target role</dt><dd>{b.jobRole.title}</dd>
              <dt>When</dt><dd>{niceDate(b.date)}, {niceTime(b.time)}</dd>
              <dt>Interviewer</dt><dd>{b.officer.name}</dd>
              {b.notes && <><dt>Student notes</dt><dd>{b.notes}</dd></>}
              {b.meetingInfo && <><dt>Venue or link</dt><dd>{b.meetingInfo}</dd></>}
            </dl>
            {b.status === 'Confirmed' && b.meetingInfo && (isLink(b.meetingInfo)
              ? <div><a className="btn" href={b.meetingInfo} target="_blank" rel="noreferrer"><Video size={17} /> Join interview</a></div>
              : <div className="note"><MapPin size={17} /> Attend at: {b.meetingInfo}</div>)}
            {b.status === 'Pending' && user.role === 'student' && <div className="note">Waiting for the interviewer to confirm.</div>}
            {open && user.role !== 'student' && (
              <form className="row" onSubmit={confirm}>
                <Field label="Room or video call link"><input value={meeting ?? b.meetingInfo} maxLength="300" onChange={(e) => setMeeting(e.target.value)} required /></Field>
                <button className="btn" disabled={busy}>{b.status === 'Pending' ? 'Confirm interview' : 'Update venue'}</button>
              </form>
            )}
            {open && <div><button className="btn sm danger" onClick={cancel} disabled={busy}>Cancel interview</button></div>}
          </Card>

          {evaluation && <EvaluationView evaluation={evaluation} rubric={rubric} />}
          {officer && b.status === 'Confirmed' && <EvaluationForm bookingId={id} rubric={rubric} onSaved={state.reload} />}
          {officer && b.status === 'Pending' && <div className="note">Confirm the interview to unlock the evaluation form.</div>}
        </div>
      )}
    </Page>
  );
}
