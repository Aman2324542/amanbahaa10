'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import {
  LayoutDashboard, Calendar, CheckSquare, Timer, Library,
  Trophy, BarChart3, User, Shield, LogOut, Menu, X,
  Moon, Sun, Languages,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useI18n } from '@/context/I18nContext';
import { useTheme } from '@/context/ThemeContext';
import { cn } from '@/lib/utils';

export function Sidebar({ onClose }: { onClose?: () => void }) {
  const pathname = usePathname();
  const { user, isAdmin, logout } = useAuth();
  const { t } = useI18n();
  const router = useRouter();

  const links = [
    { href: '/dashboard', label: t('dashboard'), icon: LayoutDashboard },
    { href: '/dashboard/schedule', label: t('schedule'), icon: Calendar },
    { href: '/dashboard/tasks', label: t('tasks'), icon: CheckSquare },
    { href: '/dashboard/focus', label: t('focus'), icon: Timer },
    { href: '/dashboard/library', label: t('library'), icon: Library },
    { href: '/dashboard/quizzes', label: t('quizzes'), icon: Trophy },
    { href: '/dashboard/progress', label: t('progress'), icon: BarChart3 },
    { href: '/dashboard/profile', label: t('profile'), icon: User },
  ];

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  return (
    <aside className="flex h-full w-64 flex-col border-e border-navy-800 bg-navy-900">
      <div className="flex items-center justify-between p-5">
        <Link href="/dashboard" className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-electric-500 to-violet-500 font-bold text-white">
            A
          </div>
          <span className="font-extrabold">AmanBahaa10</span>
        </Link>
        {onClose && (
          <button onClick={onClose} className="lg:hidden rounded-lg p-1 hover:bg-navy-700">
            <X size={18} />
          </button>
        )}
      </div>

      <nav className="flex-1 space-y-1 px-3 py-2">
        {links.map((l) => {
          const Icon = l.icon;
          const active = pathname === l.href;
          return (
            <Link
              key={l.href}
              href={l.href}
              onClick={onClose}
              className={cn(
                'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all',
                active
                  ? 'bg-gradient-to-r from-electric-500/20 to-violet-500/20 text-electric-400'
                  : 'text-slate-400 hover:bg-navy-800 hover:text-white'
              )}
            >
              <Icon size={18} />
              {l.label}
            </Link>
          );
        })}

        {isAdmin && (
          <>
            <div className="my-3 border-t border-navy-800" />
            <Link
              href="/admin"
              onClick={onClose}
              className={cn(
                'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all',
                pathname.startsWith('/admin')
                  ? 'bg-gradient-to-r from-violet-500/20 to-red-500/20 text-violet-400'
                  : 'text-violet-400 hover:bg-navy-800'
              )}
            >
              <Shield size={18} />
              {t('admin')}
            </Link>
          </>
        )}
      </nav>

      <div className="border-t border-navy-800 p-3">
        <div className="mb-2 flex items-center gap-3 rounded-xl px-3 py-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-electric-500 to-violet-500 text-sm font-bold text-white">
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{user?.name}</p>
            <p className="truncate text-xs text-slate-500">{user?.email}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-red-400 hover:bg-red-500/10"
        >
          <LogOut size={18} />
          {t('logout')}
        </button>
      </div>
    </aside>
  );
}

export function Header({ onMenu }: { onMenu: () => void }) {
  const { theme, toggle } = useTheme();
  const { locale, setLocale } = useI18n();

  return (
    <header className="flex items-center justify-between border-b border-navy-800 bg-navy-900/70 px-4 py-3 backdrop-blur-xl sm:px-6">
      <button onClick={onMenu} className="lg:hidden rounded-lg p-2 hover:bg-navy-700">
        <Menu size={20} />
      </button>
      <div className="flex-1" />
      <div className="flex items-center gap-2">
        <button
          onClick={() => setLocale(locale === 'ar' ? 'en' : 'ar')}
          className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm hover:bg-navy-800"
        >
          <Languages size={16} />
          {locale === 'ar' ? 'EN' : 'ع'}
        </button>
        <button
          onClick={toggle}
          className="rounded-lg p-2 hover:bg-navy-800"
          aria-label="Toggle theme"
        >
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>
      </div>
    </header>
  );
}
