import { Clock, CalendarCheck, ClipboardCheck, Users } from 'lucide-react';
import useFetch from '../../hooks/useFetch';
import { useAuth } from '../../context/AuthContext';
import { Page, Card, Stat } from '../../components/ui';
import InterviewTable from '../../components/InterviewTable';

export default function OfficerDashboard() {
  const { user } = useAuth();
  const state = useFetch('/bookings');
  const all = state.data || [];
  const by = (s) => all.filter((b) => b.status === s).reverse();

  return (
    <Page title={`Welcome, ${user.name}`} subtitle="Your assigned mock interviews." state={state}>
      {() => (
        <div className="stack">
          <div className="grid four">
            <Stat icon={Clock} label="Waiting for confirmation" value={by('Pending').length} tone="amber" />
            <Stat icon={CalendarCheck} label="Confirmed, to evaluate" value={by('Confirmed').length} />
            <Stat icon={ClipboardCheck} label="Completed" value={by('Completed').length} tone="green" />
            <Stat icon={Users} label="Students" value={new Set(all.filter((b) => b.status !== 'Cancelled').map((b) => b.student?._id)).size} tone="violet" />
          </div>
          <Card title="New booking requests"><InterviewTable rows={by('Pending')} role="officer" /></Card>
          <Card title="Confirmed interviews"><InterviewTable rows={by('Confirmed')} role="officer" /></Card>
        </div>
      )}
    </Page>
  );
}
