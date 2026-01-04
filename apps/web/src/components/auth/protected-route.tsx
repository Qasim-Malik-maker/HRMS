import { ReactNode, useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../../store/auth-store';

interface ProtectedRouteProps {
  children: ReactNode;
  requiredRole?: string[];
}

export default function ProtectedRoute({ children, requiredRole }: ProtectedRouteProps) {
  const { isAuthenticated, isLoading, user, checkAuth } = useAuthStore();
  const location = useLocation();

  useEffect(() => {
    if (!isAuthenticated && !isLoading) {
      checkAuth();
    }
  }, [isAuthenticated, isLoading, checkAuth]);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (requiredRole && user) {
    // Handle different role formats:
    // 1. user.role (string) - backward compatibility
    // 2. user.roles (array of strings) - new format  
    // 3. user.roles (array of objects with .name property) - current backend format
    let userRoleNames: string[] = [];
    
    // First check if user.role exists (string)
    if (user.role && typeof user.role === 'string' && user.role.length > 0) {
      userRoleNames = [user.role];
    } 
    // Then check user.roles array
    if (Array.isArray(user.roles) && user.roles.length > 0) {
      const extractedRoles = user.roles.map((r: any) => {
        // If it's already a string, return it
        if (typeof r === 'string') return r;
        // If it's an object, extract the name
        if (r && typeof r === 'object') {
          return r.name || (r.role && r.role.name) || '';
        }
        return '';
      }).filter((r: string) => r && r.length > 0);
      
      // Merge with existing roles, avoiding duplicates
      userRoleNames = [...new Set([...userRoleNames, ...extractedRoles])];
    }
    
    // Convert to uppercase for comparison (ADMIN, HR, etc.)
    const normalizedUserRoles = userRoleNames.map(r => String(r).toUpperCase().trim());
    const normalizedRequiredRoles = requiredRole.map(r => String(r).toUpperCase().trim());
    const hasRequiredRole = normalizedRequiredRoles.some(role => normalizedUserRoles.includes(role));
    
    // Debug logging
    console.log('ProtectedRoute Check:', {
      requiredRoles: normalizedRequiredRoles,
      userRoles: normalizedUserRoles,
      hasAccess: hasRequiredRole,
      userObject: { role: user.role, roles: user.roles }
    });
    
    if (!hasRequiredRole) {
      return (
        <div className="flex min-h-screen items-center justify-center">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900">Access Denied</h1>
            <p className="mt-2 text-gray-600">You don't have permission to access this page.</p>
            <p className="mt-1 text-sm text-gray-500">Required roles: {requiredRole.join(', ')}</p>
            <p className="mt-1 text-sm text-gray-500">Your roles: {userRoleNames.join(', ') || 'None'}</p>
            <p className="mt-1 text-xs text-gray-400">Debug: user.role={String(user.role || 'null')}, user.roles={JSON.stringify(user.roles || [])}</p>
            <div className="mt-4 space-x-2">
              <button
                onClick={async () => {
                  localStorage.removeItem('auth-storage');
                  localStorage.removeItem('accessToken');
                  localStorage.removeItem('refreshToken');
                  await checkAuth();
                  window.location.reload();
                }}
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
              >
                Clear Cache & Refresh
              </button>
              <button
                onClick={() => {
                  window.location.href = '/login';
                }}
                className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700"
              >
                Go to Login
              </button>
            </div>
          </div>
        </div>
      );
    }
  }

  return <>{children}</>;
}

