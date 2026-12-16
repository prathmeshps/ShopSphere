import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      const storedToken = localStorage.getItem('shopsphere_token');
      const storedUser = localStorage.getItem('shopsphere_user');

      if (storedToken && storedUser) {
        setToken(storedToken);
        try {
          setUser(JSON.parse(storedUser));
          // Refresh user profile in background
          const freshUser = await authService.getCurrentUser();
          setUser(freshUser);
          localStorage.setItem('shopsphere_user', JSON.stringify(freshUser));
        } catch (error) {
          console.error('Session expired or invalid:', error);
          logout();
        }
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  const login = async (email, password) => {
    const res = await authService.login({ email, password });
    const userObj = {
      id: res.id,
      name: res.name,
      email: res.email,
      role: res.role,
    };
    setToken(res.token);
    setUser(userObj);
    localStorage.setItem('shopsphere_token', res.token);
    localStorage.setItem('shopsphere_user', JSON.stringify(userObj));
    return userObj;
  };

  const register = async (userData) => {
    const res = await authService.register(userData);
    const userObj = {
      id: res.id,
      name: res.name,
      email: res.email,
      role: res.role,
    };
    setToken(res.token);
    setUser(userObj);
    localStorage.setItem('shopsphere_token', res.token);
    localStorage.setItem('shopsphere_user', JSON.stringify(userObj));
    return userObj;
  };

  const logout = async () => {
    await authService.logout();
    setToken(null);
    setUser(null);
  };

  const isAuthenticated = !!token && !!user;
  const isAdmin = user?.role === 'ROLE_ADMIN';

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated,
        isAdmin,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
