'use client';
import { useAuth } from '@/context/AuthContext';
import { useI18n } from '@/context/I18nContext';
import { store } from '@/lib/store';
import { Card, Badge } from '@/components/ui';
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer,
  BarChart, Bar, CartesianGrid,
} from 'recharts';

export default function ProgressPage() {
  const { user } = useAuth();
  const { t } = useI18n();
  if (!user) return null;

  const sessions = store.focusSessions.list(user.id);
  const attempts = store.quizAttempts.list(user.id);
  const tasks = store.tasks.list(user.id);
  const subjects = store.subjects.list(user.id);
  const achievements = store.achievements.list(user.id);

  // Build last 7 days study minutes
  const days: { name: string; minutes: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dayStr = d.toISOString().slice(0, 10);
    const minutes = sessions
      .filter((s) => s.completedAt.slice(0, 10) === dayStr)
      .reduce((sum, s) => sum + s.durationMinutes, 0);
    days.push({ name: d.toLocaleDateString('ar-EG', { weekday: 'short' }), minutes });
  }

  const subjectStats = subjects.map((s) => ({
    name: s.name,
    sessions: sessions.filter((x) => x.subjectId === s.id).length,
    color: s.color,
  }));

  const avgScore = attempts.length
    ? Math.round(attempts.reduce((a, x) => a + (x.score / x.total), 0) / attempts.length * 100)
    : 0;

  const completedTasks = tasks.filter((x) => x.status === 'completed').length;

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="text-2xl font-bold">{t('progress.title')}</h1>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <p className="text-sm text-slate-400">جلسات التركيز</p>
          <p className="text-3xl font-bold">{sessions.length}</p>
        </Card>
        <Card>
          <p className="text-sm text-slate-400">متوسط الاختبارات</p>
          <p className="text-3xl font-bold">{avgScore}%</p>
        </Card>
        <Card>
          <p className="text-sm text-slate-400">المهام المكتملة</p>
          <p className="text-3xl font-bold">{completedTasks}</p>
        </Card>
      </div>

      <Card>
        <h2 className="mb-4 font-bold">دقائق المذاكرة (آخر 7 أيام)</h2>
        <div style={{ width: '100%', height: 240 }}>
          <ResponsiveContainer>
            <LineChart data={days}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
              <YAxis stroke="#94a3b8" fontSize={12} />
              <Tooltip
                contentStyle={{
                  background: '#0f172a', border: '1px solid #334155',
                  borderRadius: '12px', color: '#fff',
                }}
              />
              <Line type="monotone" dataKey="minutes" stroke="#3b82f6" strokeWidth={2} dot={{ fill: '#3b82f6' }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <Card>
        <h2 className="mb-4 font-bold">الجلسات حسب المادة</h2>
        {subjectStats.length === 0 ? (
          <p className="text-sm text-slate-400">—</p>
        ) : (
          <div style={{ width: '100%', height: 240 }}>
            <ResponsiveContainer>
              <BarChart data={subjectStats}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    background: '#0f172a', border: '1px solid #334155',
                    borderRadius: '12px', color: '#fff',
                  }}
                />
                <Bar dataKey="sessions" fill="#8b5cf6" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </Card>

      <Card>
        <h2 className="mb-4 font-bold">{t('progress.achievements')}</h2>
        {achievements.length === 0 ? (
          <p className="text-sm text-slate-400">—</p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {achievements.map((a) => (
              <div key={a.id} className="flex flex-col items-center rounded-xl bg-navy-800/60 p-4 text-center">
                <span className="text-4xl">{a.icon}</span>
                <span className="mt-2 text-sm font-medium">{a.title}</span>
                <Badge color="purple" className="mt-2">
                  {new Date(a.earnedAt).toLocaleDateString('ar-EG')}
                </Badge>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
