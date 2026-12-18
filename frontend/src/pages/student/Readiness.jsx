import { Link } from 'react-router-dom';
import { Info, CalendarCheck, Star, Trophy, TriangleAlert, ArrowRight } from 'lucide-react';
import useFetch from '../../hooks/useFetch';
import { Page, Card, Stat, Ring, Progress, Empty } from '../../components/ui';
import { TrendChart, Bars, RubricRadar, radarData } from '../../components/charts';

const LABELS = { interview: 'Interview performance', questions: 'Question preparation', skills: 'Skill assessment', goal: 'Career goal progress', participation: 'Interview participation' };

export default function Readiness() {
  const state = useFetch('/students/analytics');
  const d = state.data;

  return (
    <Page title="Career readiness and analytics" subtitle="How ready you are, why, and what to do next." state={state}>
      {() => (
        <div className="stack">
          <div className="note"><Info size={18} /> The readiness score is an indicative metric calculated by this platform. It is not a prediction or guarantee of placement.</div>
          <div className="grid four">
            <Stat icon={CalendarCheck} label="Interviews completed" value={d.completedInterviews} />
            <Stat icon={Star} label="Average score" value={d.completedInterviews ? `${d.averageScore}%` : '—'} tone="amber" />
            <Stat icon={Trophy} label="Best category" value={<span className="small-value">{d.best?.name || '—'}</span>} tone="green" />
            <Stat icon={TriangleAlert} label="Weakest category" value={<span className="small-value">{d.weakest?.name || '—'}</span>} tone="violet" />
          </div>

          <div className="grid two">
            <Card title="Overall readiness">
              <div className="row center"><Ring value={d.readiness} label="Readiness" size={180} /></div>
              {d.breakdown.map((b) => <Progress key={b.key} label={`${LABELS[b.key]} (weight ${b.weight}%)`} value={b.value} />)}
            </Card>
            <Card title="Rubric profile">
              {d.completedInterviews ? <RubricRadar data={radarData(d.criteria)} /> : <Empty text="Available after your first evaluation" />}
              <Progress label="Technical skill progress" value={d.technicalProgress} />
              <Progress label="Communication progress" value={d.communicationProgress} />
            </Card>
            <Card title="Interview performance over time">
              <TrendChart data={d.trend} dataKey="score" name="Score %" empty="No evaluated interviews yet" />
            </Card>
            <Card title="Readiness over time">
              <TrendChart data={d.history} dataKey="readiness" name="Readiness %" x="date" />
            </Card>
            <Card title="Average score by category">
              <Bars data={d.categoryScores} dataKey="score" name="Average %" domain={[0, 100]} empty="No evaluated interviews yet" />
            </Card>
            <Card title={`Questions completed: ${d.questionsCompleted} of ${d.totalQuestions}`}>
              {d.preparation.map((p) => (
                <Progress key={p.name} label={p.name} value={p.total ? (p.completed / p.total) * 100 : 0} note={`${p.completed}/${p.total}`} />
              ))}
            </Card>
            <Card title="Areas to improve">
              {d.improvementAreas.length ? <ul className="bullets">{d.improvementAreas.map((a) => <li key={a}>{a}</li>)}</ul> : <Empty text="No weak areas detected right now" />}
            </Card>
            <Card title="Recommended next steps">
              {d.nextSteps.length ? d.nextSteps.map((s) => (
                <Link key={s.text} to={s.link} className="list-item"><span>{s.text}</span><ArrowRight size={17} /></Link>
              )) : <Empty text="You are on track. Keep practising." />}
            </Card>
          </div>
        </div>
      )}
    </Page>
  );
}
