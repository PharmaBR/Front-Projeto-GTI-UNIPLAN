import { useState, useEffect, createContext, useContext, ReactNode } from 'react';
import { authAPI } from '../services/auth';
import { User } from '../types/auth';
import { useToast } from '../components/ui/Toast';
import { useTranslation } from 'react-i18next';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  hasRole: (...roles: string[]) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { showToast } = useToast();
  const { t } = useTranslation();
  
  // Load user from localStorage on mount
  useEffect(() => {
    const loadUser = async () => {
      const storedUser = localStorage.getItem('user');
      const token = localStorage.getItem('access_token');
      
      if (storedUser && token) {
        try {
          // Validate token by fetching current user
          const userData = await authAPI.getCurrentUser();
          setUser(userData);
        } catch (error) {
          // Token invalid, clear storage
          localStorage.removeItem('user');
          localStorage.removeItem('access_token');
          localStorage.removeItem('refresh_token');
          localStorage.removeItem('tenant_id');
        }
      }
      
      setIsLoading(false);
    };
    
    loadUser();
  }, []);
  
  const login = async (email: string, password: string) => {
    try {
      const response = await authAPI.login({ email, password });
      const { access_token, refresh_token } = response;
      
      // Store tokens first
      localStorage.setItem('access_token', access_token);
      localStorage.setItem('refresh_token', refresh_token);
      
      // Fetch user data with the new token
      const userData = await authAPI.getCurrentUser();
      
      // Store user data
      localStorage.setItem('user', JSON.stringify(userData));
      
      // Store tenant_id separately for easy access
      if (userData.tenant_id) {
        localStorage.setItem('tenant_id', userData.tenant_id);
      }
      
      setUser(userData);
      showToast('success', t('auth.login_success'));
    } catch (error: any) {
      const message = error.response?.data?.message || t('auth.login_error');
      showToast('error', message);
      throw error;
    }
  };
  
  const logout = () => {
    setUser(null);
    authAPI.logout();
  };
  
  const hasRole = (...roles: string[]) => {
    // TODO: Add role property to User type when backend supports it
    return false; // user ? roles.includes(user.role) : false;
  };
  
  const value: AuthContextType = {
    user,
    isLoading,
    isAuthenticated: !!user,
    login,
    logout,
    hasRole,
  };
  
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};
