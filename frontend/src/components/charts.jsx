import {
  ResponsiveContainer, LineChart, Line, BarChart, Bar, RadarChart, Radar, PolarGrid, PolarAngleAxis,
  PolarRadiusAxis, XAxis, YAxis, CartesianGrid, Tooltip,
} from 'recharts';
import { Empty } from './ui';

const BLUE = '#2f4fd8';
const VIOLET = '#7c6ae6';
const grid = <CartesianGrid stroke="#e8e9f5" vertical={false} />;
const axis = { tick: { fontSize: 12, fill: '#626a8c' }, tickLine: false, axisLine: false };

const Box = ({ data, height = 240, empty, children }) =>
  data.length ? <ResponsiveContainer width="100%" height={height}>{children}</ResponsiveContainer> : <Empty text={empty || 'No data yet'} />;

export const TrendChart = ({ data, dataKey, name, x = 'label', empty }) => (
  <Box data={data} empty={empty}>
    <LineChart data={data} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
      {grid}
      <XAxis dataKey={x} {...axis} />
      <YAxis domain={[0, 100]} {...axis} />
      <Tooltip />
      <Line type="monotone" dataKey={dataKey} name={name} stroke={BLUE} strokeWidth={3} dot={{ r: 4 }} />
    </LineChart>
  </Box>
);

export const Bars = ({ data, dataKey, name, domain, empty, height }) => (
  <Box data={data} empty={empty} height={height}>
    <BarChart data={data} layout="vertical" margin={{ left: 8, right: 16 }}>
      <CartesianGrid stroke="#e8e9f5" horizontal={false} />
      <XAxis type="number" domain={domain} allowDecimals={false} {...axis} />
      <YAxis type="category" dataKey="name" width={150} {...axis} />
      <Tooltip cursor={{ fill: '#f3f2fd' }} />
      <Bar dataKey={dataKey} name={name} fill={VIOLET} radius={[0, 6, 6, 0]} barSize={16} />
    </BarChart>
  </Box>
);

export const RubricRadar = ({ data }) => (
  <ResponsiveContainer width="100%" height={270}>
    <RadarChart data={data} outerRadius="68%">
      <PolarGrid stroke="#dcdef0" />
      <PolarAngleAxis dataKey="short" tick={{ fontSize: 11, fill: '#626a8c' }} />
      <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
      <Radar name="Score %" dataKey="percentage" stroke={BLUE} fill={BLUE} fillOpacity={0.25} />
      <Tooltip />
    </RadarChart>
  </ResponsiveContainer>
);

const SHORT = { technicalKnowledge: 'Technical', problemSolving: 'Problem solving', communication: 'Communication', confidence: 'Confidence', logicalThinking: 'Logic', overallApproach: 'Approach' };
export const radarData = (criteria) => criteria.map((c) => ({ ...c, short: SHORT[c.key] }));
