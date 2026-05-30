import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import Navbar from '@/components/layout/Navbar';
import useAuthStore from '@/store/authStore';
import useSocket from '@/hooks/useSocket';

// Pages
import Landing from '@/pages/Landing';
import Login from '@/pages/Login';
import Register from '@/pages/Register';
import Dashboard from '@/pages/Dashboard';
import Browse from '@/pages/Browse';
import Profile from '@/pages/Profile';
import ProfileEdit from '@/pages/ProfileEdit';
import Teams from '@/pages/Teams';
import TeamRoom from '@/pages/TeamRoom';
import Hackathons from '@/pages/Hackathons';
import HackathonDetails from '@/pages/HackathonDetails';
import Notifications from '@/pages/Notifications';
import OrganizerDashboard from '@/pages/OrganizerDashboard';
const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 30000, retry: 1 } }
});

// Protected route wrapper
const PrivateRoute = ({ children }) => {
  const { isLoggedIn, loading } = useAuthStore();
  if (loading) return <div className='flex items-center justify-center min-h-screen'><div className='animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500'></div></div>;
  return isLoggedIn ? children : <Navigate to='/login' />;
};

function AppContent() {
  const { user, loadUser } = useAuthStore();
  useSocket(user?._id);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  return (
    <Router>
      <Navbar />
      <Routes>
        <Route path='/' element={<Landing />} />
        <Route path='/login' element={<Login />} />
        <Route path='/register' element={<Register />} />
        <Route path='/dashboard' element={<PrivateRoute>{user?.accountType === 'organizer' ? <Navigate to="/organizer/dashboard" /> : <Dashboard />}</PrivateRoute>} />
        <Route path='/organizer/dashboard' element={<PrivateRoute><OrganizerDashboard /></PrivateRoute>} />
        <Route path='/browse' element={<PrivateRoute><Browse /></PrivateRoute>} />
        <Route path='/profile' element={user ? <Navigate to={`/profile/${user._id || user.id}`} /> : <Navigate to='/login' />} />
        <Route path='/profile/:userId' element={<PrivateRoute><Profile /></PrivateRoute>} />
        <Route path='/profile/edit' element={<PrivateRoute><ProfileEdit /></PrivateRoute>} />
        <Route path='/teams' element={<PrivateRoute><Teams /></PrivateRoute>} />
        <Route path='/teams/:teamId' element={<PrivateRoute><TeamRoom /></PrivateRoute>} />
        <Route path='/hackathons' element={<Hackathons />} />
        <Route path='/hackathons/:id' element={<HackathonDetails />} />
        <Route path='/notifications' element={<PrivateRoute><Notifications /></PrivateRoute>} />
      </Routes>
      <Toaster position='top-right' toastOptions={{ style: { background: '#1e293b', color: '#f8fafc', border: '1px solid rgba(255,255,255,0.1)' } }} />
    </Router>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppContent />
    </QueryClientProvider>
  );
}
