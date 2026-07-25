import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/recoveryService';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('recovery_user');
    return saved ? JSON.parse(saved) : {
      id: 'usr-101',
      name: 'Alex Morgan',
      email: 'alex@recoveryai.org',
      role: 'user',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=250',
      emergencyContacts: [
        { name: 'Sarah Morgan', relation: 'Sister / Primary Caregiver', phone: '+1 (555) 234-5678', email: 'caregiver@recoveryai.org' },
        { name: 'Dr. Vance', relation: 'Therapist', phone: '+1 (555) 987-6543' }
      ]
    };
  });

  const [loading, setLoading] = useState(false);

  const login = async (credentials) => {
    setLoading(true);
    try {
      const data = await authService.login(credentials);
      setUser(data.user);
      return data;
    } finally {
      setLoading(false);
    }
  };

  const register = async (userData) => {
    setLoading(true);
    try {
      const data = await authService.register(userData);
      setUser(data.user);
      return data;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    authService.logout();
    setUser(null);
  };

  const switchRole = (newRole) => {
    if (!user) return;
    const updatedUser = { ...user, role: newRole };
    setUser(updatedUser);
    localStorage.setItem('recovery_user', JSON.stringify(updatedUser));
  };

  return (
    <AuthContext.Provider value={{ user, setUser, login, register, logout, switchRole, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
