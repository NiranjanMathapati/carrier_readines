import Logo from './Logo';

export default function AuthShell({ title, text, children }) {
  return (
    <div className="auth">
      <aside>
        <Logo light />
        <h2>Prepare Smarter. Practice Better. Become Career Ready.</h2>
        <p>Set a goal, practise questions, take mock interviews and track your growth.</p>
      </aside>
      <main>
        <div className="auth-box">
          <h1>{title}</h1>
          <p className="muted">{text}</p>
          {children}
        </div>
      </main>
    </div>
  );
}
