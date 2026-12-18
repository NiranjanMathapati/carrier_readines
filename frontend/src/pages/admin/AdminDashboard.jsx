import { Users, CalendarCheck, Briefcase, FileQuestion, Star, UserCog, PencilLine } from 'lucide-react';
import useFetch from '../../hooks/useFetch';
import { Page, Card, Stat, niceDate } from '../../components/ui';
import { Bars } from '../../components/charts';

export default function AdminDashboard() {
  const state = useFetch('/admin/stats');
  const d = state.data;
  return (
    <Page title="Platform overview" subtitle="Activity across all users." state={state}>
      {() => (
        <div className="stack">
          <div className="grid four">
            <Stat icon={Users} label="Students" value={d.students} />
            <Stat icon={UserCog} label="Placement officers" value={d.officers} tone="violet" />
            <Stat icon={CalendarCheck} label="Interviews booked" value={d.interviews} tone="green" />
            <Stat icon={Star} label="Average score" value={`${d.averageScore}%`} tone="amber" />
            <Stat icon={Briefcase} label="Job roles" value={d.roles} />
            <Stat icon={FileQuestion} label="Questions" value={d.questions} tone="violet" />
            <Stat icon={PencilLine} label="Questions completed" value={d.answers} tone="green" />
          </div>
          <div className="grid two">
            <Card title="Interviews by status"><Bars data={d.byStatus} dataKey="value" name="Interviews" /></Card>
            <Card title="Interviews by category"><Bars data={d.byCategory} dataKey="value" name="Interviews" /></Card>
          </div>
          <Card title="Recent activity">
            {d.activity.map((a, i) => (
              <div className="list-item" key={i}><span>{a.text}</span><span className="muted small">{niceDate(a.at)}</span></div>
            ))}
          </Card>
        </div>
      )}
    </Page>
  );
}
