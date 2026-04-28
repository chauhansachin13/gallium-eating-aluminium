import { BrowserRouter, Routes, Route, useSearchParams } from 'react-router-dom';
import { ToastProvider } from './hooks/useToast.jsx';
import { AuthProvider } from './hooks/useAuth.jsx';
import { PrivateRoute, GuestRoute } from './components/PrivateRoute.jsx';
import Navbar from './components/Navbar.jsx';
import Home from './pages/Home.jsx';
import AuthPage from './pages/AuthPage.jsx';
import SubmitComplaint from './pages/SubmitComplaint.jsx';
import MyComplaints from './pages/MyComplaints.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';
import Profile from './pages/Profile.jsx';

// Reads ?role= from URL and passes to AuthPage
function AuthPageWrapper() {
  const [params] = useSearchParams();
  const role = params.get('role') === 'admin' ? 'admin' : 'student';
  const tab  = params.get('tab')  === 'register' ? 'register' : 'login';
  return <AuthPage defaultRole={role} defaultTab={tab} />;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <Navbar />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login"    element={<GuestRoute><AuthPageWrapper /></GuestRoute>} />
            <Route path="/register" element={<GuestRoute><AuthPageWrapper /></GuestRoute>} />
            <Route path="/submit"        element={<PrivateRoute><SubmitComplaint /></PrivateRoute>} />
            <Route path="/my-complaints" element={<PrivateRoute><MyComplaints /></PrivateRoute>} />
            <Route path="/profile"       element={<PrivateRoute><Profile /></PrivateRoute>} />
            <Route path="/admin"         element={<PrivateRoute adminOnly><AdminDashboard /></PrivateRoute>} />
          </Routes>
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
