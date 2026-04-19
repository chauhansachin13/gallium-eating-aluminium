import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ToastProvider } from './hooks/useToast.jsx';
import Navbar from './components/Navbar.jsx';
import Home from './pages/Home.jsx';
import SubmitComplaint from './pages/SubmitComplaint.jsx';
import MyComplaints from './pages/MyComplaints.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <Navbar />
        <Routes>
          <Route path="/"               element={<Home />} />
          <Route path="/submit"         element={<SubmitComplaint />} />
          <Route path="/my-complaints"  element={<MyComplaints />} />
          <Route path="/admin"          element={<AdminDashboard />} />
        </Routes>
      </ToastProvider>
    </BrowserRouter>
  );
}
