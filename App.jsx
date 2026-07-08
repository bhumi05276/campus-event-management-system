import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';

// Public Pages
import LandingPage from './pages/public/LandingPage';
import Login from './pages/public/Login';
import Register from './pages/public/Register';
import ForgotPassword from './pages/public/ForgotPassword';

// Student Pages
import EventsList from './pages/student/EventsList';
import EventDetail from './pages/student/EventDetail';
import MyEvents from './pages/student/MyEvents';
import Profile from './pages/student/Profile';
import Notifications from './pages/student/Notifications';

// Admin Pages
import Dashboard from './pages/admin/Dashboard';
import ManageEvents from './pages/admin/ManageEvents';
import AddEditEvent from './pages/admin/AddEditEvent';
import ManageUsers from './pages/admin/ManageUsers';
import EventRegistrations from './pages/admin/EventRegistrations';

import Loader from './components/common/Loader';

// Protected Route Guard
const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { user, loading } = useAuth();
  if (loading) return <Loader />;
  if (!user) return <Navigate to="/login" replace />;
  if (adminOnly && user.role !== 'admin') return <Navigate to="/events" replace />;
  return children;
};

// Public-only Route (redirect logged-in users)
const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <Loader />;
  if (user) return <Navigate to={user.role === 'admin' ? '/admin/dashboard' : '/events'} replace />;
  return children;
};

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
        <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
        <Route path="/forgot-password" element={<PublicRoute><ForgotPassword /></PublicRoute>} />

        {/* Student */}
        <Route path="/events" element={<ProtectedRoute><EventsList /></ProtectedRoute>} />
        <Route path="/events/:id" element={<ProtectedRoute><EventDetail /></ProtectedRoute>} />
        <Route path="/student/my-events" element={<ProtectedRoute><MyEvents /></ProtectedRoute>} />
        <Route path="/student/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
        <Route path="/student/notifications" element={<ProtectedRoute><Notifications /></ProtectedRoute>} />

        {/* Admin */}
        <Route path="/admin/dashboard" element={<ProtectedRoute adminOnly><Dashboard /></ProtectedRoute>} />
        <Route path="/admin/events" element={<ProtectedRoute adminOnly><ManageEvents /></ProtectedRoute>} />
        <Route path="/admin/events/new" element={<ProtectedRoute adminOnly><AddEditEvent /></ProtectedRoute>} />
        <Route path="/admin/events/edit/:id" element={<ProtectedRoute adminOnly><AddEditEvent /></ProtectedRoute>} />
        <Route path="/admin/users" element={<ProtectedRoute adminOnly><ManageUsers /></ProtectedRoute>} />
        <Route path="/admin/events/:id/registrations" element={<ProtectedRoute adminOnly><EventRegistrations /></ProtectedRoute>} />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
