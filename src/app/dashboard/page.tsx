'use client';
import { useMemo } from 'react';
import Link from 'next/link';
import {
  CheckSquare, Clock, Trophy, Flame, TrendingUp, Calendar,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useI18n } from '@/context/I18nContext';
import { store } from '@/lib/store';
import { Card, Badge, Button } from '@/components/ui';
import { fmtDate, daysUntil, isOverdue, cn } from '@/lib/utils';

export default function DashboardPage() {
  const { user } = useAuth();
  const { t, locale } = useI18n();
  if (!user) return null;

  const tasks = store.tasks.list(user.id);
  const sessions = store.focusSessions.list(user.id);
  const attempts = store.quizAttempts.list(user.id);
  const achievements = store.achievements.list(user.id);

  const completed = tasks.filter((x) => x.status === 'completed').length;
  const pending = tasks.filter((x) => x.status !== 'completed');
  const completion = tasks.length ? Math.round((completed / tasks.length) * 100) : 0;

  const totalMinutes = sessions.reduce((s, x) => s + x.durationMinutes, 0);
  const upcoming = pending
    .filter((x) => x.dueDate)
    .sort((a, b) => new Date(a.dueDate!).getTime() - new Date(b.dueDate!).getTime())
    .slice(0, 5);

  const stats = [
    { label: t('dash.tasks.today'), value: pending.length, icon: CheckSquare, color: 'from-blue-500 to-cyan-500' },
    { label: t('dash.studyTime'), value: `${Math.round(totalMinutes / 60)}h`, icon: Clock, color: 'from-violet-500 to-purple-500' },
    { label: t('dash.points'), value: user.points, icon: Trophy, color: 'from-yellow-500 to-orange-500' },
    { label: t('dash.streak'), value: user.streak || 0, icon: Flame, color: 'from-red-500 to-pink-500' },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold sm:text-3xl">
          {t('welcome')}، {user.name.split(' ')[0]} 👋
        </h1>
        <p className="mt-1 text-slate-400">{t('dash.overview')}</p>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s, i) => {
          const Icon = s.icon;
          return (
            <Card key={i} className="relative overflow-hidden">
              <div className={cn('absolute -left-6 -top-6 h-24 w-24 rounded-full bg-gradient-to-br opacity-10 blur-2xl', s.color)} />
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-400">{s.label}</p>
                  <p className="mt-1 text-2xl font-bold">{s.value}</p>
                </div>
                <div className={cn('flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br text-white', s.color)}>
                  <Icon size={20} />
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Completion bar */}
      <Card>
        <div className="mb-2 flex items-center justify-between">
          <span className="text-sm font-medium">{t('dash.completion')}</span>
          <span className="text-sm font-bold text-electric-400">{completion}%</span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-navy-700">
          <div
            className="h-full rounded-full bg-gradient-to-r from-electric-500 to-violet-500 transition-all duration-700"
            style={{ width: `${completion}%` }}
          />
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Upcoming */}
        <Card>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-bold">
              <Calendar size={18} className="text-electric-400" />
              {t('dash.upcoming')}
            </h2>
            <Link href="/dashboard/tasks">
              <Button variant="ghost" size="sm">{t('tasks')}</Button>
            </Link>
          </div>
          {upcoming.length === 0 ? (
            <p className="text-sm text-slate-400">{t('tasks.empty')}</p>
          ) : (
            <ul className="space-y-2">
              {upcoming.map((task) => {
                const d = daysUntil(task.dueDate);
                const overdue = isOverdue(task.dueDate);
                return (
                  <li key={task.id} className="flex items-center justify-between rounded-xl bg-navy-800/60 p-3">
                    <div className="min-w-0">
                      <p className="truncate font-medium">{task.title}</p>
                      <p className="text-xs text-slate-400">{fmtDate(task.dueDate, locale)}</p>
                    </div>
                    <Badge color={overdue ? 'red' : d !== null && d <= 2 ? 'yellow' : 'blue'}>
                      {overdue ? 'متأخرة' : d !== null ? `${d}d` : '—'}
                    </Badge>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>

        {/* Achievements preview */}
        <Card>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-bold">
              <TrendingUp size={18} className="text-violet-400" />
              {t('progress.achievements')}
            </h2>
            <Link href="/dashboard/progress">
              <Button variant="ghost" size="sm">{t('progress')}</Button>
            </Link>
          </div>
          {achievements.length === 0 ? (
            <p className="text-sm text-slate-400">—</p>
          ) : (
            <div className="grid grid-cols-3 gap-3">
              {achievements.slice(0, 6).map((a) => (
                <div key={a.id} className="flex flex-col items-center rounded-xl bg-navy-800/60 p-3 text-center">
                  <span className="text-3xl">{a.icon}</span>
                  <span className="mt-1 text-xs">{a.title}</span>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
