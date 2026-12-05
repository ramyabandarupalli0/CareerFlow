
import { BrowserRouter, Route, Routes } from 'react-router-dom';

import MainLayout from './layouts/MainLayout';
import LandingPage from './pages/LandingPage';

import Activity from './pages/Activity';
import Analytics from './pages/Analytics';
import Applications from './pages/Applications';
import Companies from './pages/Companies';
import Dashboard from './pages/Dashboard';
import Interviews from './pages/Interviews';
import NotFound from './pages/NotFound';
import Pipeline from './pages/Pipeline';
import Settings from './pages/Settings';
import Tasks from './pages/Tasks';

import Login from './pages/Login';
import Registration from './pages/Registration';
import ForgotPassword from './pages/ForgotPassword';

import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/auth/ProtectedRoute';
import GuestRoute from './components/auth/GuestRoute';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<LandingPage />} />
          <Route element={<GuestRoute/>}>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Registration />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
          </Route>

          {/* Protected application routes */}
          <Route element={<ProtectedRoute />}>
            <Route element={<MainLayout />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/applications" element={<Applications />} />
              <Route path="/companies" element={<Companies />} />
              <Route path="/pipeline" element={<Pipeline />} />
              <Route path="/interviews" element={<Interviews />} />
              <Route path="/tasks" element={<Tasks />} />
              <Route path="/analytics" element={<Analytics />} />
              <Route path="/activity" element={<Activity />} />
              <Route path="/settings" element={<Settings />} />
            </Route>
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
