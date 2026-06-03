import { type JSX } from 'react';
import { useAuth } from '@/auth/useAuth.tsx';
import { Navigate } from 'react-router-dom';
import LoadingPage from '@/auth/LoadingPage.tsx';

export function ProtectedRoute({ children }: { children: JSX.Element }) {
  const { user, loading } = useAuth();

  if (loading) return <LoadingPage />;

  if (!user) return <Navigate to="/login" replace />;

  return children;
}
