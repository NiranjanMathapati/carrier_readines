import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth, homeFor } from '../context/AuthContext';
import useAction from '../hooks/useAction';
import { Field } from '../components/ui';
import AuthShell from '../components/AuthShell';

export default function Login() {
  const { user, login } = useAuth();
  const { busy, run } = useAction();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  if (user) return <Navigate to={homeFor(user.role)} replace />;

  const submit = (e) => {
    e.preventDefault();
    run(async () => ({ data: await login(email, password) }));
  };

  return (
    <AuthShell title="Welcome back" text="One login for students, placement officers and admins.">
      <form onSubmit={submit} className="stack">
        <Field label="Email"><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus /></Field>
        <Field label="Password"><input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required /></Field>
        <button className="btn lg" disabled={busy}>{busy ? 'Logging in…' : 'Log in'}</button>
      </form>
      <p className="muted">New student? <Link to="/register">Create an account</Link></p>
    </AuthShell>
  );
}
