import { Link } from 'react-router-dom';
import { CalendarCheck, CalendarClock, Star, UserCheck, BookOpen, CalendarPlus, Briefcase, Gauge, Target, ListTodo, FileText, ArrowRight } from 'lucide-react';
import useFetch from '../../hooks/useFetch';
import { useAuth } from '../../context/AuthContext';
import { Page, Card, Stat, Ring, Progress, Empty, Badge, niceDate, niceTime } from '../../components/ui';
import { TrendChart, Bars } from '../../components/charts';

export default function Dashboard() {
  const { user } = useAuth();
  const state = useFetch('/students/analytics');
  const d = state.data;

  return (
    <Page title={`Welcome, ${user.name.split(' ')[0]}`} subtitle="Here is where your placement preparation stands today." state={state}>
      {() => (
        <div className="stack">
          <div className="hero-card">
            <div>
              <small>Career goal</small>
              <h2>{d.targetRole || 'No target role yet'}</h2>
              <p>{d.currentGoal || 'Choose a role to get a preparation plan.'}</p>
              <div className="row">
                <Link className="btn white" to="/student/book"><CalendarPlus size={17} /> Book interview</Link>
                <Link className="btn glass" to="/student/questions"><BookOpen size={17} /> Practise</Link>
                <Link className="btn glass" to="/student/roles"><Briefcase size={17} /> Job roles</Link>
                <Link className="btn glass" to="/student/readiness"><Gauge size={17} /> Analytics</Link>
              </div>
            </div>
            <Ring value={d.readiness} label="Readiness" size={170} />
          </div>

          <div className="grid four">
            <Stat icon={CalendarCheck} label="Total mock interviews" value={d.totalInterviews} />
            <Stat icon={CalendarClock} label="Upcoming" value={d.upcoming.length} tone="violet" />
            <Stat icon={Star} label="Average score" value={d.completedInterviews ? `${d.averageScore}%` : '—'} tone="amber" />
            <Stat icon={UserCheck} label="Profile complete" value={`${d.profileCompletion}%`} tone="green" />
            <Stat icon={Target} label={`Goal completion (${d.activeGoals} active)`} value={`${d.goalCompletion}%`} />
            <Stat icon={BookOpen} label="Questions completed" value={d.questionsCompleted} tone="green" />
            <Stat icon={ListTodo} label="Questions remaining" value={d.questionsRemaining} tone="violet" />
            <Stat icon={FileText} label="Resume" value={<span className="small-value">{d.resume ? 'Uploaded' : <Link to="/student/resume">Not uploaded</Link>}</span>} tone="amber" />
          </div>

          <div className="grid two">
            <Card title="Recommended skills">
              {d.recommendedSkills.length ? <div className="chips">{d.recommendedSkills.map((s) => <span key={s}>{s}</span>)}</div> : <Empty text={d.targetRole ? 'No weak skills right now' : 'Choose a target role first'} />}
            </Card>
            <Card title="Recommended activities">
              {d.nextSteps.length ? d.nextSteps.slice(0, 4).map((s) => <Link key={s.text} to={s.link} className="list-item"><span>{s.text}</span><ArrowRight size={16} /></Link>) : <Empty text="You are on track" />}
            </Card>
          </div>

          <div className="grid two">
            <Card title="Interview score trend">
              <TrendChart data={d.trend} dataKey="score" name="Score %" empty="Your scores will appear after your first evaluation" />
            </Card>
            <Card title="Skill overview" extra={<Link to="/student/profile">Update ratings</Link>}>
              <Bars data={d.skillProgress} dataKey="rating" name="Self-rating (of 5)" domain={[0, 5]} empty="Choose a target role to see its skills" />
            </Card>
            <Card title="Upcoming interviews">
              {d.upcoming.length ? d.upcoming.map((b) => (
                <Link className="list-item" key={b._id} to={`/student/interviews/${b._id}`}>
                  <div>
                    <b>{b.category.name}</b>
                    <div className="muted small">{niceDate(b.date)} · {niceTime(b.time)} · {b.officer.name}</div>
                  </div>
                  <Badge>{b.status}</Badge>
                </Link>
              )) : <Empty text="Nothing booked yet" />}
            </Card>
            <Card title="Recent feedback">
              {d.recentFeedback.length ? d.recentFeedback.map((f) => (
                <Link className="list-item" key={f.bookingId} to={`/student/interviews/${f.bookingId}`}>
                  <div>
                    <b>{f.category}</b>
                    <div className="muted small">{f.comments}</div>
                  </div>
                  <span className="score">{f.percentage}%</span>
                </Link>
              )) : <Empty text="No feedback yet" />}
            </Card>
          </div>

          <Card title="Skill improvement across interviews">
            {d.completedInterviews ? (
              <div className="grid three tight">{d.criteria.map((c) => <Progress key={c.key} label={c.label} value={c.percentage} />)}</div>
            ) : <Empty text="Complete an interview to see criterion-wise progress" />}
          </Card>
        </div>
      )}
    </Page>
  );
}
