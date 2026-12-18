import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { PageLoader } from '../common/Loaders';

export function ProtectedRoute() {
  const { isAuthenticated, initializing, recovering } = useAuth();
  const location = useLocation();
  if (initializing) return <PageLoader />;
  if (recovering) return <Navigate to="/reset-password" replace />;
  if (!isAuthenticated) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return <Outlet />;
}

export function PublicOnlyRoute() {
  const { isAuthenticated, initializing } = useAuth();
  if (initializing) return <PageLoader />;
  if (isAuthenticated) return <Navigate to="/dashboard" replace />;
  return <Outlet />;
}
