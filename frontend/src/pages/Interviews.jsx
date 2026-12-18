import { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import useFetch from '../hooks/useFetch';
import useAction from '../hooks/useAction';
import { useAuth } from '../context/AuthContext';
import { Page, Card } from '../components/ui';
import InterviewTable from '../components/InterviewTable';

const TABS = {
  Upcoming: (b) => ['Pending', 'Confirmed'].includes(b.status),
  Completed: (b) => b.status === 'Completed',
  Cancelled: (b) => b.status === 'Cancelled',
  All: () => true,
};

export default function Interviews() {
  const { user } = useAuth();
  const state = useFetch('/bookings');
  const { run } = useAction();
  const [tab, setTab] = useState('Upcoming');

  const cancel = (b) => {
    if (window.confirm(`Cancel the ${b.category.name} interview?`)) run(() => api.put(`/bookings/${b._id}/cancel`), 'Interview cancelled', state.reload);
  };
  const rows = (state.data || []).filter(TABS[tab]);
  if (tab === 'Upcoming') rows.reverse(); // soonest first

  return (
    <Page title={user.role === 'student' ? 'My interviews' : 'Mock interviews'} state={state}
      action={user.role === 'student' && <Link className="btn" to="/student/book">Book interview</Link>}>
      {() => (
        <div className="stack">
          <div className="chips tabs">
            {Object.keys(TABS).map((t) => <button key={t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>{t} ({state.data.filter(TABS[t]).length})</button>)}
          </div>
          <Card><InterviewTable rows={rows} role={user.role} onCancel={user.role === 'officer' ? null : cancel} /></Card>
        </div>
      )}
    </Page>
  );
}
