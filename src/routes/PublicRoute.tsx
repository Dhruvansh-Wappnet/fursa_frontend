import { FC, ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RootState } from '../store/store';

interface PublicRouteProps {
  children: ReactNode;
  restricted?: boolean; // Add restricted prop to optionally restrict access for logged-in users
}

/**
 * PublicRoute component that allows access to routes without authentication
 * 
 * @param children - The child components/routes to render
 * @param restricted - Optional. If true, redirects authenticated users to home page
 *                    Useful for login/signup pages that shouldn't be accessible when logged in
 * 
 * Usage examples:
 * 
 * // Unrestricted public route (accessible by everyone):
 * <PublicRoute>
 *   <LandingPage />
 * </PublicRoute>
 * 
 * // Restricted public route (only for non-authenticated users):
 * <PublicRoute restricted>
 *   <LoginPage />
 * </PublicRoute>
 */
const PublicRoute: FC<PublicRouteProps> = ({ children, restricted = false }) => {
  const { auth_token } = useSelector((state: RootState) => state.auth.user || {});
  const location = useLocation();

  // If the route is restricted and user is logged in, redirect to home
  if (restricted && auth_token) {
    // Preserve the intended destination in state if coming from a specific route
    return <Navigate to="/" state={{ from: location }} replace />;
  }

  // Otherwise, render the children
  return <>{children}</>;
};

export default PublicRoute;