import { Navigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/features/auth/store';
import { MainLayout } from '@/components/layout';

interface ProtectedRouteProps {
  children: React.ReactNode;
  showLeftSidebar?: boolean;
  showRightSidebar?: boolean;
}

export function ProtectedRoute({ 
  children, 
  showLeftSidebar = true,
  showRightSidebar = true 
}: ProtectedRouteProps) {
  const { isAuthenticated } = useAuthStore();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return (
    <MainLayout 
      showLeftSidebar={showLeftSidebar} 
      showRightSidebar={showRightSidebar}
    >
      {children}
    </MainLayout>
  );
}

export default ProtectedRoute;
