import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import useFetch from '../../hooks/useFetch';
import useAction from '../../hooks/useAction';
import { useAuth } from '../../context/AuthContext';
import { Page, Card, Field } from '../../components/ui';
import StudentFields from '../../components/StudentFields';

export default function Profile() {
  const state = useFetch('/students/profile');
  const { user, setUser } = useAuth();
  const { busy, run } = useAction();
  const [form, setForm] = useState(null);
  const [skill, setSkill] = useState('');
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '' });

  useEffect(() => {
    if (!state.data) return;
    const { name, profile: p } = state.data;
    // Show the target role's skills even if not rated yet
    const skills = [...p.skills];
    (p.targetRole?.technicalSkills || []).forEach((n) => {
      if (!skills.some((s) => s.name.toLowerCase() === n.toLowerCase())) skills.push({ name: n, rating: 0 });
    });
    setForm({ name, usn: p.usn, branch: p.branch, semester: p.semester, phone: p.phone, college: p.college, bio: p.bio, linkedin: p.linkedin, github: p.github, skills });
  }, [state.data]);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });
  const setSkills = (skills) => setForm({ ...form, skills });
  const save = (e) => {
    e.preventDefault();
    run(() => api.put('/students/profile', form), 'Profile saved', () => {
      setUser({ ...user, name: form.name });
      return state.reload();
    });
  };
  const addSkill = () => {
    const name = skill.trim();
    if (name && !form.skills.some((s) => s.name.toLowerCase() === name.toLowerCase())) setSkills([...form.skills, { name, rating: 0 }]);
    setSkill('');
  };
  const changePassword = (e) => {
    e.preventDefault();
    run(() => api.put('/auth/password', pw), 'Password changed', () => setPw({ currentPassword: '', newPassword: '' }));
  };

  return (
    <Page title="My profile" subtitle="Keep this up to date. Interviewers can see it." state={{ error: state.error, loading: !form && !state.error }}>
      {() => (
        <div className="stack">
          <form onSubmit={save} className="stack">
            <Card title="Personal details">
              <div className="form-grid">
                <Field label="Full name"><input value={form.name} onChange={set('name')} required /></Field>
                <Field label="Email (cannot be changed)"><input value={state.data.email} disabled /></Field>
                <StudentFields form={form} set={set} />
                <Field label="College"><input value={form.college} onChange={set('college')} /></Field>
                <Field label="LinkedIn URL"><input value={form.linkedin} onChange={set('linkedin')} /></Field>
                <Field label="GitHub URL"><input value={form.github} onChange={set('github')} /></Field>
                <Field label="About me" wide><textarea rows="3" maxLength="500" value={form.bio} onChange={set('bio')} /></Field>
              </div>
            </Card>
            <Card title="Skill self-assessment">
              <p className="muted small">0 means not started, 5 means confident. These ratings count towards your readiness score.</p>
              <div className="grid two tight">
                {form.skills.map((s, i) => (
                  <label key={s.name} className="skill">
                    <span>{s.name}</span>
                    <input type="range" min="0" max="5" value={s.rating} onChange={(e) => setSkills(form.skills.map((x, j) => (j === i ? { ...x, rating: Number(e.target.value) } : x)))} />
                    <b>{s.rating}/5</b>
                  </label>
                ))}
              </div>
              <div className="row">
                <input className="grow" placeholder="Add another skill" value={skill} onChange={(e) => setSkill(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addSkill(); } }} />
                <button type="button" className="btn ghost" onClick={addSkill}>Add skill</button>
              </div>
            </Card>
            <div><button className="btn lg" disabled={busy}>Save profile</button></div>
          </form>
          <Card title="Resume" extra={<Link className="btn sm ghost" to="/student/resume">Open Resume Manager</Link>}>
            <p className="muted">Upload, preview, replace or delete your resume.</p>
          </Card>
          <Card title="Change password">
            <form onSubmit={changePassword} className="form-grid">
              <Field label="Current password"><input type="password" value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} required /></Field>
              <Field label="New password"><input type="password" minLength={8} value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} required /></Field>
              <div><button className="btn ghost" disabled={busy}>Change password</button></div>
            </form>
          </Card>
        </div>
      )}
    </Page>
  );
}
