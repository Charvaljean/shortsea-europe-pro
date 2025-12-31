import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

interface ProRouteProps {
  children: React.ReactNode;
}

const ProRoute: React.FC<ProRouteProps> = ({ children }) => {
  const { user, isAuthenticated } = useAuth();

  // Niet ingelogd → eerst login
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Ingelogd maar geen PRO → naar upgrade/premium pagina
  if (user?.subscription_status !== 'pro' && user?.subscription_status !== 'enterprise') {
    return <Navigate to="/upgrade" replace />;
  }

  return <>{children}</>;
};

export default ProRoute;
