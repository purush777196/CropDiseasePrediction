import { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { loginUser, registerUser } from '../utils/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // Load user and token from localStorage on initial render
  useEffect(() => {
    const storedToken = localStorage.getItem('cropguard-token');
    const storedUser = localStorage.getItem('cropguard-user');
    if (storedToken && storedUser) {
      setToken(storedToken);
      try {
        setUser(JSON.parse(storedUser));
      } catch {
        console.error('Failed to parse user from localStorage');
      }
    }
    setLoading(false);
  }, []);

  const login = async (identifier, password) => {
    const data = await loginUser(identifier, password);
    if (data.token && data.user) {
      setToken(data.token);
      setUser(data.user);
      localStorage.setItem('cropguard-token', data.token);
      localStorage.setItem('cropguard-user', JSON.stringify(data.user));
    }
  };

  const register = async (name, identifier, password) => {
    const data = await registerUser(name, identifier, password);
    if (data.token && data.user) {
      setToken(data.token);
      setUser(data.user);
      localStorage.setItem('cropguard-token', data.token);
      localStorage.setItem('cropguard-user', JSON.stringify(data.user));
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('cropguard-token');
    localStorage.removeItem('cropguard-user');
  };

  const value = useMemo(() => ({
    user,
    token,
    loading,
    login,
    register,
    logout,
  }), [user, token, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
