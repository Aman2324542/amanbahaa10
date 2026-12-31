'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Shield } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useI18n } from '@/context/I18nContext';
import { useTheme } from '@/context/ThemeContext';
import { Button } from '@/components/ui';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, loading, isAdmin } = useAuth();
  const router = useRouter();
  const { theme, toggle } = useTheme();
  const { locale, setLocale } = useI18n();

  useEffect(() => {
    if (!loading && !user) router.replace('/login');
    else if (!loading && !isAdmin) router.replace('/dashboard');
  }, [user, loading, isAdmin, router]);

  if (loading || !user || !isAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-violet-500 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <header className="flex items-center justify-between border-b border-navy-800 bg-navy-900/70 px-6 py-3 backdrop-blur-xl">
        <div className="flex items-center gap-3">
          <Link href="/dashboard" className="rounded-lg p-2 hover:bg-navy-800">
            <ArrowLeft size={18} />
          </Link>
          <div className="flex items-center gap-2">
            <Shield size={20} className="text-violet-400" />
            <span className="font-bold">Admin Panel</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setLocale(locale === 'ar' ? 'en' : 'ar')} className="rounded-lg px-3 py-1.5 text-sm hover:bg-navy-800">
            {locale === 'ar' ? 'EN' : 'ع'}
          </button>
          <Button size="sm" variant="outline" onClick={toggle}>
            {theme === 'dark' ? '☀️' : '🌙'}
          </Button>
        </div>
      </header>
      <main className="p-4 sm:p-6 lg:p-8">{children}</main>
    </div>
  );
}
