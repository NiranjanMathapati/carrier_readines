import { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import useFetch from '../../hooks/useFetch';
import useAction from '../../hooks/useAction';
import { useAuth } from '../../context/AuthContext';
import { Page, Card, Modal, Field, Empty } from '../../components/ui';

const TABS = { Students: 'student', Officers: 'officer', Admins: 'admin' };

export default function Users() {
  const { user: me } = useAuth();
  const state = useFetch('/admin/users');
  const { busy, run } = useAction();
  const [tab, setTab] = useState('Students');
  const [search, setSearch] = useState('');
  const [form, setForm] = useState(null); // null = modal closed
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const rows = (state.data || []).filter((u) => u.role === TABS[tab] && `${u.name} ${u.email} ${u.profile?.usn || ''}`.toLowerCase().includes(search.toLowerCase()));
  const submit = (e) => {
    e.preventDefault();
    const request = form._id
      ? () => api.put(`/admin/users/${form._id}`, { name: form.name, email: form.email })
      : () => api.post('/admin/users', form);
    run(request, form._id ? 'User updated' : 'Account created', () => { setForm(null); return state.reload(); });
  };
  const toggle = (u) => run(() => api.put(`/admin/users/${u._id}`, { isActive: !u.isActive }), u.isActive ? 'Account deactivated' : 'Account activated', state.reload);
  const remove = (u) => {
    if (window.confirm(`Delete ${u.name} and all their records?`)) run(() => api.delete(`/admin/users/${u._id}`), 'User deleted', state.reload);
  };

  return (
    <Page title="Users" subtitle="Students register themselves. Officer and admin accounts are created here." state={state}
      action={<button className="btn" onClick={() => setForm({ name: '', email: '', password: '', role: 'officer' })}>Add officer or admin</button>}>
      {() => (
        <div className="stack">
          <div className="row">
            <div className="chips tabs">{Object.keys(TABS).map((t) => <button key={t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>{t}</button>)}</div>
            <input className="grow" placeholder="Search name, email or USN" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <Card>
            {!rows.length ? <Empty text="No users found" /> : (
              <div className="table-wrap">
                <table>
                  <thead><tr><th>Name</th><th>Email</th>{tab === 'Students' && <><th>USN</th><th>Target role</th></>}<th>Status</th><th><span className="sr">Actions</span></th></tr></thead>
                  <tbody>
                    {rows.map((u) => (
                      <tr key={u._id}>
                        <td><b>{tab === 'Students' ? <Link to={`/admin/students/${u._id}`}>{u.name}</Link> : u.name}</b></td>
                        <td>{u.email}</td>
                        {tab === 'Students' && <><td>{u.profile?.usn}</td><td>{u.profile?.targetRole?.title || '—'}</td></>}
                        <td><span className={`badge ${u.isActive ? 'confirmed' : 'cancelled'}`}>{u.isActive ? 'Active' : 'Inactive'}</span></td>
                        <td className="actions">
                          <button className="btn sm ghost" onClick={() => setForm({ _id: u._id, name: u.name, email: u.email })}>Edit</button>
                          {u._id !== me.id && (
                            <>
                              <button className="btn sm ghost" onClick={() => toggle(u)}>{u.isActive ? 'Deactivate' : 'Activate'}</button>
                              <button className="btn sm danger" onClick={() => remove(u)}>Delete</button>
                            </>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
          {form && (
            <Modal title={form._id ? 'Edit user' : 'New account'} onClose={() => setForm(null)}>
              <form onSubmit={submit} className="stack">
                <Field label="Name"><input value={form.name} onChange={set('name')} required /></Field>
                <Field label="Email"><input type="email" value={form.email} onChange={set('email')} required /></Field>
                {!form._id && (
                  <>
                    <Field label="Password (8+ with a number)"><input type="password" minLength={8} value={form.password} onChange={set('password')} required /></Field>
                    <Field label="Role"><select value={form.role} onChange={set('role')}><option value="officer">Placement officer</option><option value="admin">Admin</option></select></Field>
                  </>
                )}
                <button className="btn lg" disabled={busy}>Save</button>
              </form>
            </Modal>
          )}
        </div>
      )}
    </Page>
  );
}
