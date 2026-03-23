import { Navigate } from 'react-router-dom';
import { useAuthStore } from '@/store/useAuthStore';
import { LoadingSpinner } from './LoadingSpinner';

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuthStore();

  if (loading) return <LoadingSpinner text="Checking auth..." />;
  if (!user) return <Navigate to="/login" replace />;
  return <>{children}</>;
}
