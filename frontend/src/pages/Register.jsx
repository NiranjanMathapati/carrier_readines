import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import useAction from '../hooks/useAction';
import AuthShell from '../components/AuthShell';
import StudentFields from '../components/StudentFields';
import { Field } from '../components/ui';

export default function Register() {
  const navigate = useNavigate();
  const { busy, run } = useAction();
  const [form, setForm] = useState({ name: '', email: '', password: '', usn: '', branch: '', semester: '', phone: '' });
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const submit = (e) => {
    e.preventDefault();
    run(() => api.post('/auth/register', form), 'Registration successful. Please log in.', () => navigate('/login'));
  };

  return (
    <AuthShell title="Create your student account" text="All fields are required.">
      <form onSubmit={submit} className="form-grid">
        <Field label="Full name" wide><input value={form.name} onChange={set('name')} required /></Field>
        <Field label="Email"><input type="email" value={form.email} onChange={set('email')} required /></Field>
        <Field label="Password (8+ with a number)"><input type="password" value={form.password} onChange={set('password')} minLength={8} required /></Field>
        <StudentFields form={form} set={set} />
        <button className="btn lg wide" disabled={busy}>{busy ? 'Creating account…' : 'Register'}</button>
      </form>
      <p className="muted">Already registered? <Link to="/login">Log in</Link></p>
    </AuthShell>
  );
}
