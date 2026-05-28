import { ReactNode, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { RootState } from '../store/store';
import Loader from '../components/UI/Loader';

interface RedirectIfLoggedInProps {
  children: ReactNode;
}

/**
 * A component that redirects to home page if user is already logged in
 */
const RedirectIfLoggedIn = ({ children }: RedirectIfLoggedInProps) => {
  const navigate = useNavigate();
  const token = useSelector((state: RootState) => state.auth?.user?.auth_token);
  const [isRedirecting, setIsRedirecting] = useState(false);

  useEffect(() => {
    if (token) {
      // Set redirecting state to show loader
      setIsRedirecting(true);
      
      // Small timeout to ensure loader is shown before redirect
      const redirectTimer = setTimeout(() => {
        // If user is already logged in, redirect to home page
        navigate('/');
      }, 100);
      
      return () => clearTimeout(redirectTimer);
    }
  }, [token, navigate]);

  // Show loader when redirecting
  if (isRedirecting) {
    return <Loader />;
  }

  // Only render children if user is not logged in
  return !token ? <>{children}</> : null;
};

export default RedirectIfLoggedIn; 