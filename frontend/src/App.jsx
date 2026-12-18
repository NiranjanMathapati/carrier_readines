import { useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import DashboardLayout from './layouts/DashboardLayout';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/student/Dashboard';
import Profile from './pages/student/Profile';
import Goals from './pages/student/Goals';
import Roles from './pages/student/Roles';
import Questions from './pages/student/Questions';
import Book from './pages/student/Book';
import Readiness from './pages/student/Readiness';
import Resume from './pages/student/Resume';
import Availability from './pages/officer/Availability';
import Interviews from './pages/Interviews';
import InterviewDetail from './pages/InterviewDetail';
import AdminDashboard from './pages/admin/AdminDashboard';
import Users from './pages/admin/Users';
import ManageRoles from './pages/admin/ManageRoles';
import ManageQuestions from './pages/admin/ManageQuestions';
import OfficerDashboard from './pages/officer/OfficerDashboard';
import StudentView from './pages/officer/StudentView';

const area = (role) => (
  <ProtectedRoute role={role}>
    <DashboardLayout />
  </ProtectedRoute>
);

export default function App() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);

  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route path="/student" element={area('student')}>
        <Route index element={<Dashboard />} />
        <Route path="profile" element={<Profile />} />
        <Route path="goals" element={<Goals />} />
        <Route path="roles" element={<Roles />} />
        <Route path="questions" element={<Questions />} />
        <Route path="book" element={<Book />} />
        <Route path="interviews" element={<Interviews />} />
        <Route path="interviews/:id" element={<InterviewDetail />} />
        <Route path="readiness" element={<Readiness />} />
        <Route path="resume" element={<Resume />} />
      </Route>

      <Route path="/officer" element={area('officer')}>
        <Route index element={<OfficerDashboard />} />
        <Route path="interviews" element={<Interviews />} />
        <Route path="interviews/:id" element={<InterviewDetail />} />
        <Route path="students/:id" element={<StudentView />} />
        <Route path="availability" element={<Availability />} />
      </Route>

      <Route path="/admin" element={area('admin')}>
        <Route index element={<AdminDashboard />} />
        <Route path="users" element={<Users />} />
        <Route path="roles" element={<ManageRoles />} />
        <Route path="questions" element={<ManageQuestions />} />
        <Route path="interviews" element={<Interviews />} />
        <Route path="interviews/:id" element={<InterviewDetail />} />
        <Route path="students/:id" element={<StudentView />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
