import React from 'react';
import { Navigate } from 'react-router-dom';

interface ProtectedRouteProps {
  children: React.ReactNode;
  isAuthenticated?: boolean;
  allowedRoles?: string[];
  userRole?: string;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  isAuthenticated = false,
  allowedRoles,
  userRole,
}) => {
  /*
  // Temporarily disable authentication - always allow access
  // Check if user has required role (if authenticated)
  if (isAuthenticated && allowedRoles && userRole && !allowedRoles.includes(userRole)) {
    return <Navigate to="/dashboard" replace />;
  }
  */

  return <>{children}</>;
};
