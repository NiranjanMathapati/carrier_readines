import { Link } from 'react-router-dom';
import { Target, BookOpen, CalendarCheck, ClipboardCheck, Gauge, LineChart, ArrowRight, Check } from 'lucide-react';
import Logo from '../components/Logo';
import { Ring, Progress } from '../components/ui';
import { useAuth, homeFor } from '../context/AuthContext';

const FEATURES = [
  [Target, 'Career goals', 'Pick a job role and follow a milestone plan built around its skills.'],
  [BookOpen, 'Question bank', 'Technical, aptitude and HR questions with saved answers and progress.'],
  [CalendarCheck, 'Mock interviews', 'Book a free slot with a placement officer. No double booking.'],
  [ClipboardCheck, 'Rubric feedback', 'Six criteria, 100 marks, with strengths and improvement areas.'],
  [Gauge, 'Readiness score', 'One indicative number made from five measurable signals.'],
  [LineChart, 'Analytics', 'See your best and weakest categories and how you improve.'],
];
const STEPS = [
  ['Create your profile', 'Register with your USN and choose a target role.'],
  ['Practise', 'Answer questions by category and difficulty.'],
  ['Get interviewed', 'Book a slot and attend your mock interview.'],
  ['Improve', 'Read your feedback and track your readiness.'],
];
const BENEFITS = [
  'Know exactly which skills your target role needs',
  'Practise in one place instead of five different websites',
  'Get specific, scored feedback from a real evaluator',
  'Walk into placements with evidence of your progress',
];

export default function Landing() {
  const { user } = useAuth();
  const start = user ? homeFor(user.role) : '/register';

  return (
    <div className="landing">
      <header className="nav">
        <Logo />
        <nav>
          <a href="#features">Features</a>
          <a href="#how">How it works</a>
          <a href="#sdg">SDG 8</a>
          <Link to={user ? start : '/login'} className="btn ghost">{user ? 'My dashboard' : 'Log in'}</Link>
        </nav>
      </header>

      <section className="hero">
        <div>
          <div className="eyebrow"><span /> Career preparation workspace</div>
          <h1>Build confidence for your <em>next interview.</em></h1>
          <p>CareerReady brings career goals, practice questions, mock interviews and scored feedback together, so you can see what to work on next.</p>
          <div className="row">
            <Link to={start} className="btn lg">Start preparing <ArrowRight size={18} /></Link>
            <a href="#how" className="btn lg ghost">See how it works</a>
          </div>
          <div className="hero-caption"><span className="caption-line" /> Goals · Practice · Feedback</div>
        </div>
        <div className="preview" aria-hidden="true">
          <div className="preview-head"><span className="preview-mark">C</span><div><b>Readiness overview</b><small>Sample dashboard</small></div><span className="preview-dots">•••</span></div>
          <div className="preview-body row">
            <Ring value={72} label="Readiness" />
            <div className="grow">
              <Progress label="Technical" value={78} />
              <Progress label="Communication" value={70} />
              <Progress label="Preparation" value={64} />
            </div>
          </div>
          <div className="preview-foot"><span /> Illustrative progress data</div>
        </div>
      </section>

      <section id="features" className="section">
        <h2>Everything your preparation needs</h2>
        <div className="grid three">
          {FEATURES.map(([Icon, title, text]) => (
            <div className="card feature" key={title}>
              <span className="stat-icon blue"><Icon size={22} /></span>
              <h3>{title}</h3>
              <p className="muted">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="how" className="section band">
        <h2>How it works</h2>
        <ol className="grid four steps">
          {STEPS.map(([title, text], i) => (
            <li className="card" key={title}>
              <b>{i + 1}</b>
              <h3>{title}</h3>
              <p className="muted">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="sdg" className="section grid two">
        <div>
          <h2>Benefits for students</h2>
          <ul className="ticks">
            {BENEFITS.map((b) => <li key={b}><Check size={18} /> {b}</li>)}
          </ul>
        </div>
        <div className="card sdg">
          <h3>SDG 8: Decent Work and Economic Growth</h3>
          <p>Better interview preparation improves employability and helps young people move into productive, decent jobs.</p>
          <h3>SDG 4: Quality Education</h3>
          <p>Structured practice and feedback build the technical and vocational skills that employment needs.</p>
        </div>
      </section>

      <section className="cta">
        <h2>Your next interview starts with practice</h2>
        <Link to={start} className="btn lg white">{user ? 'Open dashboard' : 'Create your free account'}</Link>
      </section>

      <footer>
        <Logo />
        <p className="muted">Career Readiness and Mock Interview Platform · Software Engineering project</p>
      </footer>
    </div>
  );
}
