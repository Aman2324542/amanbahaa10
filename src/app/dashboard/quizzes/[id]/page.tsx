'use client';
import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, CheckCircle2, XCircle } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useI18n } from '@/context/I18nContext';
import { store } from '@/lib/store';
import { Button, Card, useToast } from '@/components/ui';
import { cn } from '@/lib/utils';

export default function QuizTakePage() {
  const params = useParams();
  const router = useRouter();
  const { user, refresh } = useAuth();
  const { t } = useI18n();
  const toast = useToast();
  const [answers, setAnswers] = useState<number[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);

  if (!user) return null;
  const userId = user.id;
  const quiz = store.quizzes.list(userId).find((q) => q.id === params.id);
  if (!quiz) {
    return (
      <div className="text-center">
        <p className="mb-4">الاختبار غير موجود</p>
        <Button onClick={() => router.push('/dashboard/quizzes')}>رجوع</Button>
      </div>
    );
  }
  const currentQuiz = quiz;

  function select(qi: number, oi: number) {
    setAnswers((a) => {
      const n = [...a];
      n[qi] = oi;
      return n;
    });
  }

  function submit() {
    const correct = currentQuiz.questions.reduce((s, q, i) => s + (answers[i] === q.correctIndex ? 1 : 0), 0);
    store.quizAttempts.add(userId, {
      quizId: currentQuiz.id, score: correct, total: currentQuiz.questions.length,
      answers, completedAt: new Date().toISOString(),
    });
    store.addPoints(userId, correct * 20);
    store.achievements.add(userId, {
      key: 'currentQuiz_' + currentQuiz.id, title: currentQuiz.title, icon: '🏆',
      earnedAt: new Date().toISOString(),
    });
    setScore(correct);
    setSubmitted(true);
    refresh();
    toast.show(`+${correct * 20} points`);
  }

  if (submitted) {
    const pct = Math.round((score / currentQuiz.questions.length) * 100);
    return (
      <div className="mx-auto max-w-2xl space-y-6 animate-fade-in">
        <Card className="text-center">
          <div className="mb-4 text-6xl">{pct >= 80 ? '🎉' : pct >= 50 ? '👍' : '📚'}</div>
          <h1 className="text-2xl font-bold">{t('currentQuizzes.result')}</h1>
          <p className="mt-2 text-4xl font-extrabold text-electric-400">{pct}%</p>
          <p className="mt-1 text-slate-400">{score} / {currentQuiz.questions.length}</p>
          <div className="mt-6 flex gap-3">
            <Button onClick={() => router.push('/dashboard/currentQuizzes')} className="flex-1">رجوع</Button>
            <Button
              variant="outline"
              onClick={() => { setAnswers([]); setSubmitted(false); }}
              className="flex-1"
            >
              إعادة
            </Button>
          </div>
        </Card>

        {currentQuiz.questions.map((q, i) => {
          const ok = answers[i] === q.correctIndex;
          return (
            <Card key={q.id}>
              <div className="mb-2 flex items-start gap-2">
                {ok
                  ? <CheckCircle2 size={20} className="mt-0.5 shrink-0 text-emerald-500" />
                  : <XCircle size={20} className="mt-0.5 shrink-0 text-red-500" />}
                <p className="font-medium">{q.text}</p>
              </div>
              <div className="space-y-1 pl-7 text-sm">
                {q.options.map((o, j) => (
                  <p
                    key={j}
                    className={cn(
                      'rounded-lg px-3 py-1.5',
                      j === q.correctIndex && 'bg-emerald-500/15 text-emerald-400',
                      j === answers[i] && j !== q.correctIndex && 'bg-red-500/15 text-red-400',
                      j !== q.correctIndex && j !== answers[i] && 'text-slate-400'
                    )}
                  >
                    {o}
                  </p>
                ))}
              </div>
            </Card>
          );
        })}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6 animate-fade-in">
      <div className="flex items-center gap-3">
        <button onClick={() => router.back()} className="rounded-lg p-2 hover:bg-navy-800">
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1 className="text-2xl font-bold">{currentQuiz.title}</h1>
          {currentQuiz.description && <p className="text-sm text-slate-400">{currentQuiz.description}</p>}
        </div>
      </div>

      {currentQuiz.questions.map((q, qi) => (
        <Card key={q.id}>
          <p className="mb-3 font-medium">{qi + 1}. {q.text}</p>
          <div className="space-y-2">
            {q.options.map((o, oi) => (
              <button
                key={oi}
                onClick={() => select(qi, oi)}
                className={cn(
                  'w-full rounded-xl border px-4 py-2.5 text-right transition-all',
                  answers[qi] === oi
                    ? 'border-electric-500 bg-electric-500/15 text-electric-400'
                    : 'border-navy-700 hover:border-navy-600'
                )}
              >
                {o}
              </button>
            ))}
          </div>
        </Card>
      ))}

      <Button
        onClick={submit}
        className="w-full"
        disabled={answers.length !== currentQuiz.questions.length || answers.some((a) => a === undefined)}
      >
        إرسال الاختبار
      </Button>
    </div>
  );
}
