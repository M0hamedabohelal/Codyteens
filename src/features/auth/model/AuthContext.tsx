'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { User, UserRole } from '@/shared/types';
import { logger } from '@/shared/lib/logger';

/**
 * Identity comes from the server, not from localStorage.
 *
 * The session cookie is httpOnly and HMAC-signed by /api/auth/session, so the
 * client can neither read nor forge it. Every field below mirrors what
 * GET /api/auth/session reports. localStorage keeps only cosmetic preferences
 * (the selected grade), never identity or role.
 */

export interface SignUpData {
  name: string;
  email: string;
  studentPhone: string;
  parentPhone: string;
  gradeId: string;
  password?: string;
}

interface AuthContextType {
  user: User | null;
  isReady: boolean;
  login: (email: string, password?: string, role?: UserRole, gradeId?: string) => Promise<User | null>;
  signup: (data: SignUpData) => Promise<User | null>;
  logout: () => Promise<void>;
  setGrade: (gradeId: string) => void;
  updateUser: (updates: Partial<User>) => void;
  refreshSession: () => Promise<User | null>;
  isAuthenticated: boolean;
  isAdmin: boolean;
}

const gradeKey = (email: string) => `egypt_edu_grade_${email.toLowerCase().trim()}`;

function readStoredUserData(email: string | undefined): { gradeId?: string; studentPhone?: string; parentPhone?: string } {
  if (!email || typeof window === 'undefined') return {};
  try {
    const emailLower = email.toLowerCase().trim();
    return {
      gradeId: localStorage.getItem(gradeKey(email)) || undefined,
      studentPhone: localStorage.getItem(`egypt_edu_student_phone_${emailLower}`) || undefined,
      parentPhone: localStorage.getItem(`egypt_edu_parent_phone_${emailLower}`) || undefined,
    };
  } catch {
    return {};
  }
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isReady, setIsReady] = useState(false);

  // Hydrate once from the signed server session.
  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const res = await fetch('/api/auth/session', {
          credentials: 'same-origin',
          cache: 'no-store',
        });
        if (!res.ok) {
          // A transient server failure (DB busy during a rebuild, cold start, 5xx) must not
          // surface as a dev-overlay error: fall back to "no session" and let route guards
          // decide where the visitor goes.
          logger.warn(`session GET failed: ${res.status}`);
          if (!cancelled) setUser(null);
          return;
        }
        const data = (await res.json()) as { user: User | null };
        if (cancelled) return;
        if (data.user) {
          const stored = readStoredUserData(data.user.email);
          setUser({
            ...data.user,
            gradeId: stored.gradeId || data.user.gradeId,
            studentPhone: stored.studentPhone || data.user.studentPhone,
            parentPhone: stored.parentPhone || data.user.parentPhone,
          });
        } else {
          setUser(null);
        }
      } catch (e) {
        logger.error('Failed to load session', e);
        if (!cancelled) setUser(null);
      } finally {
        if (!cancelled) setIsReady(true);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(
    async (email: string, password?: string, _role: UserRole = 'student', gradeId?: string): Promise<User | null> => {
      // The role argument is intentionally ignored - the server decides it based on ADMIN_EMAILS & password.
      try {
        const res = await fetch('/api/auth/session', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'same-origin',
          body: JSON.stringify({ action: 'login', email, password, gradeId }),
        });
        if (!res.ok) {
          logger.error('Login failed', res.status);
          return null;
        }
        const data = (await res.json()) as { user: User | null };
        if (!data.user) return null;

        const stored = readStoredUserData(data.user.email);
        const resolved: User = {
          ...data.user,
          gradeId: stored.gradeId || data.user.gradeId,
          studentPhone: stored.studentPhone || data.user.studentPhone,
          parentPhone: stored.parentPhone || data.user.parentPhone,
        };
        setUser(resolved);
        return resolved;
      } catch (e) {
        logger.error('Login request failed', e);
        return null;
      }
    },
    []
  );

  const signup = useCallback(
    async (data: SignUpData): Promise<User | null> => {
      try {
        const res = await fetch('/api/auth/session', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'same-origin',
          body: JSON.stringify({
            action: 'signup',
            name: data.name,
            email: data.email,
            password: data.password,
            gradeId: data.gradeId,
            studentPhone: data.studentPhone,
            parentPhone: data.parentPhone,
          }),
        });
        if (!res.ok) {
          logger.error('Signup failed', res.status);
          return null;
        }
        const resData = (await res.json()) as { user: User | null };
        if (!resData.user) return null;

        const emailLower = resData.user.email.toLowerCase().trim();
        try {
          localStorage.setItem(gradeKey(resData.user.email), data.gradeId);
          localStorage.setItem(`egypt_edu_grade_selected_${emailLower}`, 'true');
          localStorage.setItem('egypt_edu_grade_selected', 'true');
          localStorage.setItem(`egypt_edu_student_phone_${emailLower}`, data.studentPhone);
          localStorage.setItem(`egypt_edu_parent_phone_${emailLower}`, data.parentPhone);
        } catch {
          // localStorage unavailable
        }

        const resolved: User = {
          ...resData.user,
          gradeId: data.gradeId,
          studentPhone: data.studentPhone,
          parentPhone: data.parentPhone,
        };
        setUser(resolved);
        return resolved;
      } catch (e) {
        logger.error('Signup request failed', e);
        return null;
      }
    },
    []
  );

  const logout = useCallback(async () => {
    try {
      await fetch('/api/auth/session', { method: 'DELETE', credentials: 'same-origin' });
    } catch (e) {
      logger.error('Logout request failed', e);
    }
    setUser(null);
  }, []);

  const setGrade = useCallback((gradeId: string) => {
    if (gradeId !== 'grade-1' && gradeId !== 'grade-2') return;
    setUser((prev) => {
      if (!prev) return prev;
      try {
        const emailLower = prev.email.toLowerCase().trim();
        localStorage.setItem(gradeKey(prev.email), gradeId);
        localStorage.setItem(`egypt_edu_grade_selected_${emailLower}`, 'true');
        localStorage.setItem('egypt_edu_grade_selected', 'true');
      } catch {
        /* storage unavailable - keep the in-memory value */
      }
      return { ...prev, gradeId };
    });
  }, []);

  const updateUser = useCallback((updates: Partial<User>) => {
    setUser((prev) => (prev ? { ...prev, ...updates } : prev));
  }, []);

  const refreshSession = useCallback(async (): Promise<User | null> => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);
    try {
      const res = await fetch('/api/auth/session', {
        credentials: 'same-origin',
        cache: 'no-store',
        signal: controller.signal,
      });
      if (!res.ok) throw new Error(`session GET failed: ${res.status}`);
      const data = (await res.json()) as { user: User | null };
      if (data.user) {
        const stored = readStoredUserData(data.user.email);
        const resolved: User = {
          ...data.user,
          gradeId: stored.gradeId || data.user.gradeId,
          studentPhone: stored.studentPhone || data.user.studentPhone,
          parentPhone: stored.parentPhone || data.user.parentPhone,
        };
        setUser(resolved);
        return resolved;
      } else {
        setUser(null);
        return null;
      }
    } catch (e) {
      logger.error('Failed to refresh session', e);
      return null;
    } finally {
      clearTimeout(timeoutId);
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isReady,
        login,
        signup,
        logout,
        setGrade,
        updateUser,
        refreshSession,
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
