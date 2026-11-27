import React, { Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navigation from './components/Navigation';

// Lazy load components for performance
const Login = React.lazy(() => import('./pages/Login'));
const Register = React.lazy(() => import('./pages/Register'));
const ForgotPassword = React.lazy(() => import('./pages/ForgotPassword'));
const Contact = React.lazy(() => import('./pages/Contact'));
const Privacy = React.lazy(() => import('./pages/Privacy'));
const Help = React.lazy(() => import('./pages/Help'));
const DonorDashboard = React.lazy(() => import('./pages/DonorDashboard'));
const VolunteerDashboard = React.lazy(() => import('./pages/VolunteerDashboard'));
const NGODashboard = React.lazy(() => import('./pages/NGODashboard'));
const Receipt = React.lazy(() => import('./pages/Receipt'));
const AdminDashboard = React.lazy(() => import('./pages/AdminDashboard'));

// A simple protected route wrapper
const ProtectedRoute = ({ children, allowedRole }) => {
  const role = localStorage.getItem('role');
  const token = localStorage.getItem('token');
  
  if (!token) return <Navigate to="/login" />;
  // If they try to access a page they don't have permission for, send them to their own home page
  if (allowedRole && role !== allowedRole) return <Navigate to="/" />;
  
  return children;
};

// Intelligently routes the user to their specific dashboard based on role
const HomeRedirect = () => {
  const role = localStorage.getItem('role');
  const token = localStorage.getItem('token');
  
  if (!token || !role) return <Navigate to="/login" />;
  
  if (role === 'DONOR') return <Navigate to="/donor" />;
  if (role === 'VOLUNTEER') return <Navigate to="/volunteer" />;
  if (role === 'NGO') return <Navigate to="/ngo" />;
  if (role === 'ADMIN') return <Navigate to="/admin" />;
  
  return <Navigate to="/login" />;
};

function App() {
  return (
    <Router>
      <div 
        className="min-h-screen font-sans bg-cover bg-center bg-fixed text-gray-900 dark:text-gray-100 relative"
        style={{ backgroundImage: `url('/bg-food-donation.jpg')` }}
      >
        <div className="absolute inset-0 bg-white/70 dark:bg-gray-900/85 pointer-events-none fixed"></div>
        <div className="relative z-10">
          <Navigation />
          <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
          <Suspense fallback={
            <div className="flex justify-center items-center h-[50vh]">
              <div className="w-12 h-12 rounded-full border-4 border-gray-200 border-t-green-600 animate-spin"></div>
            </div>
          }>
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/privacy" element={<Privacy />} />
              <Route path="/help" element={<Help />} />
              
              <Route path="/donor" element={
                <ProtectedRoute allowedRole="DONOR">
                  <DonorDashboard />
                </ProtectedRoute>
              } />
              
              <Route path="/volunteer" element={
                <ProtectedRoute allowedRole="VOLUNTEER">
                  <VolunteerDashboard />
                </ProtectedRoute>
              } />
              
              <Route path="/ngo" element={
                <ProtectedRoute allowedRole="NGO">
                  <NGODashboard />
                </ProtectedRoute>
              } />
              
              <Route path="/receipt/:id" element={
                <ProtectedRoute allowedRole="DONOR">
                  <Receipt />
                </ProtectedRoute>
              } />
              
              <Route path="/admin" element={
                <ProtectedRoute allowedRole="ADMIN">
                  <AdminDashboard />
                </ProtectedRoute>
              } />
              
              {/* Fallback route */}
              <Route path="/" element={<HomeRedirect />} />
              <Route path="*" element={<HomeRedirect />} />
            </Routes>
          </Suspense>
        </main>
        </div>
      </div>
    </Router>
  );
}

export default App;
