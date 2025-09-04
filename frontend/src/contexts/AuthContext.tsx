import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import axios from 'axios';

interface User {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  role: 'PATIENT' | 'DOCTOR' | 'ADMIN';
  phoneNumber?: string;
  ville?: string;
  
  // Patient specific fields
  dateOfBirth?: string;
  nationalId?: string;
  address?: string;
  city?: string;
  postalCode?: string;
  medicalHistory?: string;
  bloodType?: string;
  
  // Doctor specific fields
  specialtyId?: number;
  specialty?: {
    id: number;
    name: string;
  };
  licenseNumber?: string;
  qualifications?: string;
  bio?: string;
  consultationFee?: number;
  yearsOfExperience?: number;
  clinicAddress?: string;
  clinicCity?: string;
  clinicPostalCode?: string;
  hospital?: string;
  
  // Legacy fields for compatibility
  experience?: number;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (userData: RegisterData) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
  isLoading: boolean;
}

interface RegisterData {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  ville?: string;
  role: 'PATIENT' | 'DOCTOR' | 'ADMIN';
  
  // Patient specific fields
  dateOfBirth?: string;
  nationalId?: string;
  address?: string;
  city?: string;
  postalCode?: string;
  medicalHistory?: string;
  bloodType?: string;
  
  // Doctor specific fields
  specialtyId?: number;
  licenseNumber?: string;
  qualifications?: string;
  bio?: string;
  consultationFee?: number;
  yearsOfExperience?: number;
  clinicAddress?: string;
  clinicCity?: string;
  clinicPostalCode?: string;
  hospital?: string;
  
  // Legacy fields for compatibility
  specialty?: string;
  experience?: number;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
  const [isLoading, setIsLoading] = useState(true);

  axios.defaults.baseURL = 'http://localhost:8080/api';

  useEffect(() => {
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      // Validate token and get user info
      fetchCurrentUser();
    } else {
      setIsLoading(false);
    }
  }, [token]);

  const fetchCurrentUser = async () => {
    try {
      const response = await axios.get('/auth/me');
      setUser(response.data);
    } catch (error) {
      console.error('Failed to fetch user:', error);
      logout();
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (email: string, password: string) => {
    try {
      const response = await axios.post('/auth/signin', { email, password });
      const { token: newToken, user: userData } = response.data;
      
      setToken(newToken);
      setUser(userData);
      localStorage.setItem('token', newToken);
      axios.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
    } catch (error) {
      console.error('Login failed:', error);
      throw new Error('Échec de la connexion. Vérifiez vos identifiants.');
    }
  };

  const register = async (userData: RegisterData) => {
    try {
      const response = await axios.post('/auth/signup', userData);
      const { token: newToken, user: newUser } = response.data;
      
      setToken(newToken);
      setUser(newUser);
      localStorage.setItem('token', newToken);
      axios.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
    } catch (error: any) {
      console.error('Registration failed:', error);
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
      throw new Error('Échec de l\'inscription. Veuillez réessayer.');
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('token');
    delete axios.defaults.headers.common['Authorization'];
  };

  const value: AuthContextType = {
    user,
    token,
    login,
    register,
    logout,
    isAuthenticated: !!user,
    isLoading,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
