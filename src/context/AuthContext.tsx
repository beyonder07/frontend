import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { authAPI, submissionAPI } from '../services/api';
import type { User, AuthRequest } from '../types';
import toast from 'react-hot-toast';

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (credentials: AuthRequest) => Promise<void>;
  register: (userData: { username: string; email: string; password: string }) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');
    
    if (storedToken && storedUser) {
      setToken(storedToken);
      setUser(JSON.parse(storedUser));
    }
    setIsLoading(false);
  }, []);

  const login = async (credentials: AuthRequest) => {
    try {
      const response = await authAPI.login(credentials);
      setToken(response.access_token);
      localStorage.setItem('token', response.access_token);
      
      // Store minimal user info - full user info will be fetched when needed
      // The user ID will be obtained from submissions or dashboard API calls
      const userData: User = {
        id: '', // Will be fetched when needed
        username: credentials.username,
        email: '',
        role: 'USER' as const,
        createdAt: new Date().toISOString(),
      };
      setUser(userData);
      localStorage.setItem('user', JSON.stringify(userData));
      
      // Try to fetch full user info from submissions to get the user ID
      // This is a workaround - ideally we'd have a /auth/me endpoint
      try {
        const submissions = await submissionAPI.getAll();
        if (submissions.length > 0 && submissions[0].user) {
          const fullUser = submissions[0].user;
          if (fullUser.username === credentials.username) {
            setUser(fullUser);
            localStorage.setItem('user', JSON.stringify(fullUser));
          }
        }
      } catch (err) {
        // If fetching fails, use minimal user object
        // User ID will be fetched when needed from other endpoints
      }
      
      toast.success('Login successful!');
    } catch (error: any) {
      toast.error(error.response?.data || 'Login failed');
      throw error;
    }
  };

  const register = async (userData: { username: string; email: string; password: string }) => {
    try {
      const newUser = await authAPI.register(userData);
      setUser(newUser);
      toast.success('Registration successful! Please login.');
    } catch (error: any) {
      toast.error(error.response?.data || 'Registration failed');
      throw error;
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    toast.success('Logged out successfully');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        login,
        register,
        logout,
        isAuthenticated: !!user && !!token,
        isLoading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

