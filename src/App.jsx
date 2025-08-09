import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { observer } from 'mobx-react-lite';
import { Toaster } from 'react-hot-toast';
import authStore from './stores/authStore.js';
import LandingPage from './components/LandingPage.jsx';
import Layout from './components/Layout.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Dashboard from './pages/Dashboard.jsx';
import StudentProfile from './pages/StudentProfile.jsx';
import SupervisorProfile from './pages/SupervisorProfile.jsx';
import StudentAllocation from './pages/StudentAllocation.jsx';
import AdminUserManagement from './pages/AdminUserManagement.jsx';
import AdminAllocations from './pages/AdminAllocations.jsx';
import BrowseSupervisors from './pages/BrowseSupervisors.jsx';
import BrowseStudents from './pages/BrowseStudents.jsx';
import MySupervisorStudents from './pages/MySupervisorStudents.jsx';
import AdminMatching from './pages/AdminMatching.jsx';
import AdminReports from './pages/AdminReports.jsx';
import UserSettings from './pages/UserSettings.jsx';
import LoadingSpinner from './components/LoadingSpinner.jsx';

const App = observer(() => {
  const { loading } = authStore;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <LoadingSpinner size="large" text="Loading ISPAS..." />
      </div>
    );
  }

  return (
    <Router>
      <div className="App">
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
          {/* Protected routes */}
          <Route path="/app" element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }>
            <Route index element={<Navigate to="/app/dashboard" replace />} />
            <Route path="dashboard" element={<Dashboard />} />
            
            {/* Student routes */}
            <Route path="profile" element={
              <ProtectedRoute allowedRoles={['student', 'supervisor']}>
                {authStore.userRole === 'student' ? <StudentProfile /> : <SupervisorProfile />}
              </ProtectedRoute>
            } />
            
            <Route path="allocation" element={
              <ProtectedRoute allowedRoles={['student']}>
                <StudentAllocation />
              </ProtectedRoute>
            } />
            
            <Route path="browse-supervisors" element={
              <ProtectedRoute allowedRoles={['student']}>
                <BrowseSupervisors />
              </ProtectedRoute>
            } />
            
            {/* Supervisor routes */}
            <Route path="my-students" element={
              <ProtectedRoute allowedRoles={['supervisor']}>
                <MySupervisorStudents />
              </ProtectedRoute>
            } />
            
            <Route path="browse-students" element={
              <ProtectedRoute allowedRoles={['supervisor']}>
                <BrowseStudents />
              </ProtectedRoute>
            } />
            
            {/* Admin routes */}
            <Route path="users" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminUserManagement />
              </ProtectedRoute>
            } />
            
            <Route path="allocations" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminAllocations />
              </ProtectedRoute>
            } />
            
            <Route path="matching" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminMatching />
              </ProtectedRoute>
            } />
            
            <Route path="reports" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminReports />
              </ProtectedRoute>
            } />
            
            {/* Settings */}
            <Route path="settings" element={
              <UserSettings />
            } />
          </Route>
          
          {/* Catch all route */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        
        <Toaster 
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#fff',
              color: '#374151',
              boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
              border: '1px solid #e5e7eb',
            },
            success: {
              iconTheme: {
                primary: '#10b981',
                secondary: '#fff',
              },
            },
            error: {
              iconTheme: {
                primary: '#ef4444',
                secondary: '#fff',
              },
            },
          }}
        />
      </div>
    </Router>
  );
});

export default App;