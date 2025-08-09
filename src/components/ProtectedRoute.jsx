import { observer } from 'mobx-react-lite';
import { Navigate } from 'react-router-dom';
import authStore from '../stores/authStore.js';
import LoadingSpinner from './LoadingSpinner.jsx';

const ProtectedRoute = observer(({ children, allowedRoles = [] }) => {
  const { isAuthenticated, userRole, loading } = authStore;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="large" text="Authenticating..." />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(userRole)) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
});

export default ProtectedRoute;