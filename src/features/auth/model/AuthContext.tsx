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

function setSessionCookie(user: User | null) {
  if (typeof document === 'undefined') return;
  if (user) {
    const sessionData = {
      id: user.id,
      email: user.email,
      role: user.role,
      gradeId: user.gradeId,
      name: user.name,
    };
    const value = encodeURIComponent(JSON.stringify(sessionData));
    document.cookie = `codeway_session=${value}; path=/; max-age=604800; SameSite=Lax`;
  } else {
    document.cookie = 'codeway_session=; path=/; max-age=0; SameSite=Lax';
  }
}

function getSessionFromCookie(): User | null {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.match(/(?:^|;\s*)codeway_session=([^;]+)/);
  if (!match) return null;
  try {
    const decoded = decodeURIComponent(match[1]);
    const parsed = JSON.parse(decoded);
    if (parsed && (parsed.role === 'student' || parsed.role === 'admin')) {
      return {
        id: parsed.id || (parsed.role === 'admin' ? defaultAdmin.id : defaultStudent.id),
        name: parsed.name || (parsed.role === 'admin' ? defaultAdmin.name : defaultStudent.name),
        email: parsed.email,
        role: parsed.role,
        gradeId: parsed.gradeId || defaultStudent.gradeId,
        avatar: '',
      };
    }
  } catch (e) {
    logger.error('Failed to parse session cookie', e);
  }
  return null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    try {
      if (typeof window !== 'undefined') {
        const isLoggedOut = localStorage.getItem('egypt_edu_logged_out') === 'true';
        if (!isLoggedOut) {
          // Priority 1: Check server cookie
          const cookieUser = getSessionFromCookie();
          if (cookieUser) {
            setUser(cookieUser);
            localStorage.setItem('egypt_edu_auth_user', JSON.stringify(cookieUser));
          } else {
            // Priority 2: Fall back to localStorage if cookie not yet set
            const saved = localStorage.getItem('egypt_edu_auth_user');
            if (saved) {
              try {
                const parsed = JSON.parse(saved);
                if (parsed && parsed.avatar && parsed.avatar.includes('unsplash.com')) {
                  parsed.avatar = '';
                }
                setUser(parsed);
                setSessionCookie(parsed);
              } catch (e) {
                logger.error('Failed to parse saved user', e);
              }
            }
          }
        } else {
          setSessionCookie(null);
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
      setSessionCookie(user);
    } else {
      localStorage.removeItem('egypt_edu_auth_user');
      localStorage.setItem('egypt_edu_logged_out', 'true');
      setSessionCookie(null);
    }
  }, [user, isReady]);

  const login = (email: string, role: UserRole = 'student', gradeId?: string) => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('egypt_edu_logged_out');
    }
    let newUser: User;
    if (role === 'admin') {
      newUser = {
        ...defaultAdmin,
        email: email || defaultAdmin.email,
      };
    } else {
      const emailLower = (email || defaultStudent.email).toLowerCase().trim();
      let resolvedGrade = gradeId;
      if (!resolvedGrade && typeof window !== 'undefined') {
        resolvedGrade = localStorage.getItem(`egypt_edu_grade_${emailLower}`) || undefined;
      }
      resolvedGrade = resolvedGrade || defaultStudent.gradeId;

      newUser = {
        ...defaultStudent,
        email: email || defaultStudent.email,
        gradeId: resolvedGrade,
      };
    }
    setUser(newUser);
    setSessionCookie(newUser);
  };

  const logout = () => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('egypt_edu_logged_out', 'true');
      localStorage.removeItem('egypt_edu_auth_user');
    }
    setSessionCookie(null);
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
      const updatedUser = {
        ...user,
        gradeId,
      };
      setUser(updatedUser);
      setSessionCookie(updatedUser);
    }
  };

  const switchRole = (role: UserRole) => {
    const newUser = role === 'admin' ? defaultAdmin : defaultStudent;
    setUser(newUser);
    setSessionCookie(newUser);
  };

  const updateUser = (updates: Partial<User>) => {
    setUser((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, ...updates };
      setSessionCookie(updated);
      return updated;
    });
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
        isAdmin: user?.role === 'admin',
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
