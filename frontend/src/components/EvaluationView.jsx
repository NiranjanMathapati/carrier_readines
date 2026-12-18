import { Card, Progress, Ring } from './ui';
import { RubricRadar, radarData } from './charts';

export default function EvaluationView({ evaluation: e, rubric }) {
  const criteria = rubric.map((r) => ({ key: r.key, percentage: Math.round((e.scores[r.key] / r.max) * 100) }));
  return (
    <div className="grid two">
      <Card title={`Score: ${e.total} / 100`}>
        <div className="row center"><Ring value={e.percentage} label="Percentage" /></div>
        {rubric.map((r) => <Progress key={r.key} label={r.label} value={(e.scores[r.key] / r.max) * 100} note={`${e.scores[r.key]}/${r.max}`} />)}
      </Card>
      <Card title="Performance shape"><RubricRadar data={radarData(criteria)} /></Card>
      <Card title="Comments"><p>{e.comments}</p></Card>
      <Card title="Strengths"><p>{e.strengths}</p></Card>
      <Card title="Areas of improvement"><p>{e.improvements}</p></Card>
      <Card title="Recommendations"><p>{e.recommendations || 'None added'}</p></Card>
    </div>
  );
}
