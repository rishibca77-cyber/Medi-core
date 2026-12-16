import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Loader } from './Loader';
import { useAuth } from '../context/AuthContext';

interface ProtectedRouteProps {
  children: ReactNode;
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { isAuthenticated, isInitializing, authNotice } = useAuth();
  const location = useLocation();

  if (isInitializing) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <Loader label="Restoring your MediCore session..." />
      </div>
    );
  }

  if (!isAuthenticated) {
    // If the user explicitly logged out (authNotice present), do not preserve /account as from-path
    const shouldPreserveFrom = !authNotice && location.pathname !== '/account';
    return (
      <Navigate
        to="/login"
        state={shouldPreserveFrom ? { from: location.pathname } : undefined}
        replace
      />
    );
  }

  return <>{children}</>;
}
