'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, UserRole } from '@/shared/types';
import { logger } from '@/shared/lib/logger';

interface AuthContextType {
  user: User | null;
  isReady: boolean;
  login: (email: string, role?: UserRole, gradeId?: string) => void;
  logout: () => void;
  setGrade: (gradeId: string) => void;
  switchRole: (role: UserRole) => void;
  updateUser: (updates: Partial<User>) => void;
  isAuthenticated: boolean;
  isAdmin: boolean;
}

const defaultStudent: User = {
  id: 'std-1',
  name: 'أحمد مصطفى كامل',
  email: 'ahmed.mostafa@student.edu.eg',
  role: 'student',
  gradeId: 'grade-2',
  avatar: ''
};

const defaultAdmin: User = {
  id: 'adm-1',
  name: 'أ.د. سامح عبد الرحمن',
  email: 'sameh.prof@edu.gov.eg',
  role: 'admin',
  avatar: ''
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    try {
      if (typeof window !== 'undefined') {
        const isLoggedOut = localStorage.getItem('egypt_edu_logged_out') === 'true';
        if (!isLoggedOut) {
          const saved = localStorage.getItem('egypt_edu_auth_user');
          if (saved) {
            try {
              const parsed = JSON.parse(saved);
              if (parsed && parsed.avatar && parsed.avatar.includes('unsplash.com')) {
                parsed.avatar = '';
              }
              setUser(parsed);
            } catch (e) {
              logger.error('Failed to parse saved user', e);
            }
          }
        }
      }
    } finally {
      setIsReady(true);
    }
  }, []);

  useEffect(() => {
    if (!isReady || typeof window === 'undefined') return;
    if (user) {
      localStorage.setItem('egypt_edu_auth_user', JSON.stringify(user));
      localStorage.removeItem('egypt_edu_logged_out');
    } else {
      localStorage.removeItem('egypt_edu_auth_user');
      localStorage.setItem('egypt_edu_logged_out', 'true');
    }
  }, [user, isReady]);

  const login = (email: string, role: UserRole = 'student', gradeId?: string) => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('egypt_edu_logged_out');
    }
    if (role === 'admin') {
      setUser({
        ...defaultAdmin,
        email: email || defaultAdmin.email
      });
    } else {
      const emailLower = (email || defaultStudent.email).toLowerCase().trim();
      let resolvedGrade = gradeId;
      if (!resolvedGrade && typeof window !== 'undefined') {
        resolvedGrade = localStorage.getItem(`egypt_edu_grade_${emailLower}`) || undefined;
      }
      resolvedGrade = resolvedGrade || defaultStudent.gradeId;

      setUser({
        ...defaultStudent,
        email: email || defaultStudent.email,
        gradeId: resolvedGrade
      });
    }
  };

  const logout = () => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('egypt_edu_logged_out', 'true');
      localStorage.removeItem('egypt_edu_auth_user');
    }
    setUser(null);
  };

  const setGrade = (gradeId: string) => {
    if (user) {
      if (typeof window !== 'undefined') {
        const emailLower = user.email.toLowerCase().trim();
        localStorage.setItem(`egypt_edu_grade_${emailLower}`, gradeId);
        localStorage.setItem(`egypt_edu_grade_selected_${emailLower}`, 'true');
        localStorage.setItem('egypt_edu_grade_selected', 'true');
      }
      setUser({
        ...user,
        gradeId
      });
    }
  };

  const switchRole = (role: UserRole) => {
    if (role === 'admin') {
      setUser(defaultAdmin);
    } else {
      setUser(defaultStudent);
    }
  };

  const updateUser = (updates: Partial<User>) => {
    setUser(prev => (prev ? { ...prev, ...updates } : prev));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isReady,
        login,
        logout,
        setGrade,
        switchRole,
        updateUser,
        isAuthenticated: !!user,
        isAdmin: user?.role === 'admin'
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

export default AuthProvider;
