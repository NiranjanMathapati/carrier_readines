import { useNavigate, useParams } from 'react-router-dom';
import useFetch from '../../hooks/useFetch';
import { Page, Card, Progress, Empty, niceDate } from '../../components/ui';

export default function StudentView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const state = useFetch(`/students/${id}`);
  const d = state.data;
  const p = d?.profile;

  return (
    <Page title={d?.name || 'Student profile'} subtitle={d?.email} state={state}
      action={<button className="btn ghost" onClick={() => navigate(-1)}>Back</button>}>
      {() => (
        <div className="grid two">
          <Card title="Profile">
            <dl>
              <dt>USN</dt><dd>{p.usn}</dd>
              <dt>Branch</dt><dd>{p.branch}, semester {p.semester}</dd>
              <dt>Phone</dt><dd>{p.phone}</dd>
              <dt>College</dt><dd>{p.college || '—'}</dd>
              <dt>Target role</dt><dd>{p.targetRole?.title || 'Not selected'}</dd>
              <dt>About</dt><dd>{p.bio || '—'}</dd>
            </dl>
          </Card>
          <Card title="Self-rated skills">
            {p.skills.length ? p.skills.map((s) => <Progress key={s.name} label={s.name} value={s.rating * 20} note={`${s.rating}/5`} />) : <Empty text="No skills rated" />}
          </Card>
          <Card title="Previous evaluations" className="span">
            {d.evaluations.length ? d.evaluations.map((e) => (
              <div className="list-item" key={e._id}>
                <div>
                  <b>{e.booking.category?.name}</b>
                  <div className="muted small">{niceDate(e.booking.date)} · {e.improvements}</div>
                </div>
                <span className="score">{e.percentage}%</span>
              </div>
            )) : <Empty text="No evaluations yet" />}
          </Card>
        </div>
      )}
    </Page>
  );
}
