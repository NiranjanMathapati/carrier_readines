import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, UserRound, Target, Briefcase, BookOpen, CalendarPlus, CalendarCheck, Gauge,
  Users, FileQuestion, LogOut, Menu, FileText, Clock,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Logo from '../components/Logo';

const NAV = {
  student: [
    ['', 'Dashboard', LayoutDashboard], ['readiness', 'Readiness', Gauge], ['goals', 'Career goals', Target],
    ['roles', 'Job roles', Briefcase], ['questions', 'Question bank', BookOpen], ['book', 'Book interview', CalendarPlus],
    ['interviews', 'My interviews', CalendarCheck], ['resume', 'Resume Manager', FileText], ['profile', 'Profile', UserRound],
  ],
  officer: [['', 'Dashboard', LayoutDashboard], ['interviews', 'Interviews', CalendarCheck], ['availability', 'My availability', Clock]],
  admin: [
    ['', 'Dashboard', LayoutDashboard], ['users', 'Users', Users], ['roles', 'Job roles', Briefcase],
    ['questions', 'Question bank', FileQuestion], ['interviews', 'Interviews', CalendarCheck],
  ],
};
const TITLES = { student: 'Student', officer: 'Placement officer', admin: 'Administrator' };

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <div className="shell">
      <aside className={open ? 'sidebar open' : 'sidebar'}>
        <Logo light />
        <nav>
          {NAV[user.role].map(([path, label, Icon]) => (
            <NavLink key={label} to={`/${user.role}${path && `/${path}`}`} end={!path} onClick={() => setOpen(false)}>
              <Icon size={19} /> {label}
            </NavLink>
          ))}
        </nav>
        <button className="logout" onClick={() => { logout(); navigate('/login'); }}>
          <LogOut size={18} /> Log out
        </button>
      </aside>
      {open && <div className="scrim" onClick={() => setOpen(false)} />}
      <div className="main">
        <div className="topbar">
          <button className="icon-btn menu" onClick={() => setOpen(true)} aria-label="Open menu"><Menu size={22} /></button>
          <span className="spacer" />
          <div className="who">
            <span className="avatar">{user.name[0]}</span>
            <div>
              <b>{user.name}</b>
              <div className="muted small">{TITLES[user.role]}</div>
            </div>
          </div>
        </div>
        <main className="content"><Outlet /></main>
      </div>
    </div>
  );
}
