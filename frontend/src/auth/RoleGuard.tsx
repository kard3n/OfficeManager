import React from 'react';
import { useAuth } from '@/auth/useAuth.tsx';
import { Navigate } from 'react-router-dom';
import LoadingPage from '@/auth/LoadingPage.tsx';
import type { UserRole } from '@/common/types/types.ts';
import { hasAnyRole } from '@/common/utils/userUtils.ts';

interface Props {
  allowedRoles: UserRole[];
  children: React.ReactNode;
}

/**
 * RoleGuard
 *
 * A wrapper component for pages that are only accessible if the user has certain roles.
 *
 * Props:
 * - `allowedRoles` list of UserRoles that grant access to the child component.
 * - `children` children of the component, i.e. the page component for which access should be limited.
 */
const RoleGuard: React.FC<Props> = ({ allowedRoles, children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return <LoadingPage />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (hasAnyRole(user, allowedRoles)) {
    return children;
  } else {
    return <Navigate to="/" replace />;
  }
};

export default RoleGuard;
