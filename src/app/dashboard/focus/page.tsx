'use client';
import { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, Timer } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useI18n } from '@/context/I18nContext';
import { store } from '@/lib/store';
import { Button, Card, useToast, Select } from '@/components/ui';

const WORK_MIN = 25;
const BREAK_MIN = 5;

export default function FocusPage() {
  const { user, refresh } = useAuth();
  const { t } = useI18n();
  const toast = useToast();
  const [mode, setMode] = useState<'work' | 'break'>('work');
  const [seconds, setSeconds] = useState(WORK_MIN * 60);
  const [running, setRunning] = useState(false);
  const [subjectId, setSubjectId] = useState('');
  const startRef = useRef<number | null>(null);
  const [, force] = useState(0);
  if (!user) return null;

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setSeconds((s) => {
        if (s <= 1) {
          setRunning(false);
          if (mode === 'work') {
            store.focusSessions.add(user.id, {
              subjectId: subjectId || undefined,
              durationMinutes: WORK_MIN,
              startedAt: new Date(startRef.current || Date.now()).toISOString(),
              completedAt: new Date().toISOString(),
            });
            store.addPoints(user.id, 25);
            store.achievements.add(user.id, {
              key: 'session_' + Date.now(),
              title: 'جلسة تركيز', icon: '🎯',
              earnedAt: new Date().toISOString(),
            });
            toast.show('+25 points 🎯');
            refresh();
            setMode('break');
            return BREAK_MIN * 60;
          } else {
            setMode('work');
            return WORK_MIN * 60;
          }
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running, mode, subjectId, user.id, refresh, toast]);

  function start() {
    startRef.current = Date.now();
    setRunning(true);
  }

  function reset() {
    setRunning(false);
    setSeconds((mode === 'work' ? WORK_MIN : BREAK_MIN) * 60);
  }

  const sessions = store.focusSessions.list(user.id);
  const subjects = store.subjects.list(user.id);
  const totalMinutes = sessions.reduce((s, x) => s + x.durationMinutes, 0);
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  const total = (mode === 'work' ? WORK_MIN : BREAK_MIN) * 60;
  const progress = ((total - seconds) / total) * 100;

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="text-2xl font-bold">{t('focus.title')}</h1>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <div className="flex flex-col items-center py-8">
            <div className="mb-2 flex gap-2">
              <Button
                variant={mode === 'work' ? 'primary' : 'ghost'}
                size="sm"
                onClick={() => { setMode('work'); setSeconds(WORK_MIN * 60); setRunning(false); }}
              >
                {t('focus.work')}
              </Button>
              <Button
                variant={mode === 'break' ? 'primary' : 'ghost'}
                size="sm"
                onClick={() => { setMode('break'); setSeconds(BREAK_MIN * 60); setRunning(false); }}
              >
                {t('focus.break')}
              </Button>
            </div>

            <div className="relative my-6">
              <svg className="h-56 w-56 -rotate-90">
                <circle cx="112" cy="112" r="100" strokeWidth="10" stroke="rgba(100,116,139,0.2)" fill="none" />
                <circle
                  cx="112" cy="112" r="100"
                  strokeWidth="10"
                  stroke={mode === 'work' ? '#3b82f6' : '#10b981'}
                  fill="none"
                  strokeDasharray={2 * Math.PI * 100}
                  strokeDashoffset={2 * Math.PI * 100 * (1 - progress / 100)}
                  strokeLinecap="round"
                  className="transition-all duration-1000"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-5xl font-extrabold tabular-nums">
                  {String(m).padStart(2, '0')}:{String(s).padStart(2, '0')}
                </span>
                <span className="mt-1 text-sm text-slate-400">
                  {mode === 'work' ? t('focus.work') : t('focus.break')}
                </span>
              </div>
            </div>

            <div className="mb-4 w-full max-w-xs">
              <Select value={subjectId} onChange={(e: any) => setSubjectId(e.target.value)}>
                <option value="">بدون مادة</option>
                {subjects.map((x: any) => <option key={x.id} value={x.id}>{x.name}</option>)}
              </Select>
            </div>

            <div className="flex gap-3">
              {running
                ? <Button onClick={() => setRunning(false)} variant="secondary"><Pause size={18} /> {t('focus.pause')}</Button>
                : <Button onClick={start}><Play size={18} /> {t('focus.start')}</Button>}
              <Button onClick={reset} variant="outline"><RotateCcw size={18} /> {t('focus.reset')}</Button>
            </div>
          </div>
        </Card>

        <Card>
          <h2 className="mb-4 flex items-center gap-2 font-bold">
            <Timer size={18} className="text-electric-400" />
            {t('focus.sessions')}
          </h2>
          <div className="mb-4 space-y-1 text-sm">
            <p className="text-slate-400">{t('dash.studyTime')}</p>
            <p className="text-2xl font-bold">{Math.round(totalMinutes / 60)}h {totalMinutes % 60}m</p>
          </div>
          <div className="space-y-2 max-h-80 overflow-y-auto">
            {sessions.slice().reverse().map((s) => (
              <div key={s.id} className="flex items-center justify-between rounded-lg bg-navy-800/60 p-2 text-sm">
                <span>{new Date(s.completedAt).toLocaleDateString()}</span>
                <span className="text-slate-400">{s.durationMinutes}m</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
