'use client';
import { ReactNode } from 'react';
import { ThemeProvider } from './ThemeContext';
import { I18nProvider } from './I18nContext';
import { AuthProvider } from './AuthContext';
import { ToastProvider } from '@/components/ui';

export function Providers({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider>
      <I18nProvider>
        <AuthProvider>
          <ToastProvider>{children}</ToastProvider>
        </AuthProvider>
      </I18nProvider>
    </ThemeProvider>
  );
}
