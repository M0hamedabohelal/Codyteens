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

interface AuthContextType {
  user: User | null;
  isReady: boolean;
  login: (email: string, role?: UserRole, gradeId?: string) => Promise<User | null>;
  logout: () => Promise<void>;
  setGrade: (gradeId: string) => void;
  updateUser: (updates: Partial<User>) => void;
  isAuthenticated: boolean;
  isAdmin: boolean;
}

const gradeKey = (email: string) => `egypt_edu_grade_${email.toLowerCase().trim()}`;

function readStoredGrade(email: string | undefined): string | undefined {
  if (!email || typeof window === 'undefined') return undefined;
  try {
    return localStorage.getItem(gradeKey(email)) || undefined;
  } catch {
    return undefined;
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
        if (!res.ok) throw new Error(`session GET failed: ${res.status}`);
        const data = (await res.json()) as { user: User | null };
        if (cancelled) return;
        if (data.user) {
          const stored = readStoredGrade(data.user.email);
          setUser(stored ? { ...data.user, gradeId: stored } : data.user);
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
    async (email: string, _role: UserRole = 'student', gradeId?: string): Promise<User | null> => {
      // The role argument is intentionally ignored - the server decides it.
      try {
        const res = await fetch('/api/auth/session', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'same-origin',
          body: JSON.stringify({ email, gradeId }),
        });
        if (!res.ok) {
          logger.error('Login failed', res.status);
          return null;
        }
        const data = (await res.json()) as { user: User | null };
        if (!data.user) return null;

        const stored = readStoredGrade(data.user.email);
        const resolved: User = stored ? { ...data.user, gradeId: stored } : data.user;
        setUser(resolved);
        return resolved;
      } catch (e) {
        logger.error('Login request failed', e);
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

  return (
    <AuthContext.Provider
      value={{
        user,
        isReady,
        login,
        logout,
        setGrade,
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
