import React, { ReactNode } from 'react';
import { ErrorBoundary } from '@/shared/ui';
import { ThemeProvider, NotificationProvider } from '@/shared/context';
import { AuthProvider } from '@/features/auth';
import { CurriculumProvider } from '@/features/curriculum';
import { ProgressProvider } from '@/features/progress';

export interface AppProvidersProps {
  children: ReactNode;
}

export const AppProviders: React.FC<AppProvidersProps> = ({ children }) => {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <NotificationProvider>
          <AuthProvider>
            <CurriculumProvider>
              <ProgressProvider>
                {children}
              </ProgressProvider>
            </CurriculumProvider>
          </AuthProvider>
        </NotificationProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
};

export default AppProviders;
