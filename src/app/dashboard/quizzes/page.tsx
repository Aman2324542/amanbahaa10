'use client';
import { useState } from 'react';
import Link from 'next/link';
import { Plus, Trophy, Trash2 } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useI18n } from '@/context/I18nContext';
import { store } from '@/lib/store';
import { Button, Card, Input, Select, Textarea, Modal, Badge, EmptyState, useToast } from '@/components/ui';
import { uid } from '@/lib/utils';

export default function QuizzesPage() {
  const { user } = useAuth();
  const { t } = useI18n();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [, force] = useState(0);
  const refresh = () => force((n) => n + 1);
  if (!user) return null;
  const userId = user.id;

  const quizzes = store.quizzes.list(userId);
  const attempts = store.quizAttempts.list(userId);
  const subjects = store.subjects.list(userId);

  function del(id: string) {
    store.quizzes.remove(userId, id);
    toast.show(t('success'));
    refresh();
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{t('quizzes')}</h1>
        <Button onClick={() => setOpen(true)}><Plus size={18} /> {t('quizzes.add')}</Button>
      </div>

      {quizzes.length === 0 ? (
        <EmptyState
          icon={<Trophy size={40} />}
          title={t('quizzes.empty')}
          action={<Button onClick={() => setOpen(true)}><Plus size={16} /> {t('quizzes.add')}</Button>}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {quizzes.map((q) => {
            const subject = subjects.find((s) => s.id === q.subjectId);
            const qAttempts = attempts.filter((a) => a.quizId === q.id);
            const best = qAttempts.length ? Math.max(...qAttempts.map((a) => Math.round((a.score / a.total) * 100))) : null;
            return (
              <Card key={q.id} className="flex flex-col">
                <div className="mb-3 flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="font-bold">{q.title}</h3>
                    {subject && <p className="text-xs" style={{ color: subject.color }}>{subject.name}</p>}
                  </div>
                  <button onClick={() => del(q.id)} className="rounded-lg p-1.5 text-slate-500 hover:bg-red-500/10 hover:text-red-400">
                    <Trash2 size={14} />
                  </button>
                </div>
                {q.description && <p className="mb-3 text-sm text-slate-400 line-clamp-2">{q.description}</p>}
                <div className="mb-3 flex flex-wrap gap-1.5">
                  <Badge color="blue">{q.questions.length} سؤال</Badge>
                  {best !== null && <Badge color="green">أفضل: {best}%</Badge>}
                  {qAttempts.length > 0 && <Badge color="gray">{qAttempts.length} محاولة</Badge>}
                </div>
                <Link href={`/dashboard/quizzes/${q.id}`} className="mt-auto">
                  <Button className="w-full">{t('quizzes.start')}</Button>
                </Link>
              </Card>
            );
          })}
        </div>
      )}

      <QuizModal open={open} onClose={() => setOpen(false)} subjects={subjects} onCreated={() => { setOpen(false); refresh(); }} />
    </div>
  );
}

function QuizModal({ open, onClose, subjects, onCreated }: any) {
  const { user } = useAuth();
  const { t } = useI18n();
  const toast = useToast();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [questions, setQuestions] = useState<any[]>([
    { id: uid(), text: '', options: ['', '', '', ''], correctIndex: 0 },
  ]);

  function updateQuestion(i: number, patch: any) {
    setQuestions((qs) => qs.map((q, idx) => (idx === i ? { ...q, ...patch } : q)));
  }

  function addQuestion() {
    setQuestions((qs) => [...qs, { id: uid(), text: '', options: ['', '', '', ''], correctIndex: 0 }]);
  }

  function removeQuestion(i: number) {
    setQuestions((qs) => qs.filter((_, idx) => idx !== i));
  }

  function submit() {
    if (!user || !title.trim()) return;
    const valid = questions.filter((q) => q.text.trim() && q.options.every((o: string) => o.trim()));
    if (valid.length === 0) {
      toast.show('أضف سؤالًا صالحًا', 'error');
      return;
    }
    store.quizzes.add(user.id, {
      title: title.trim(), description: description.trim(),
      subjectId: subjectId || undefined,
      questions: valid, createdAt: new Date().toISOString(),
    });
    toast.show(t('success'));
    setTitle(''); setDescription('');
    setQuestions([{ id: uid(), text: '', options: ['', '', '', ''], correctIndex: 0 }]);
    onCreated();
  }

  return (
    <Modal open={open} onClose={onClose} title={t('quizzes.add')}>
      <div className="space-y-3 max-h-[70vh] overflow-y-auto pr-1">
        <Input placeholder="عنوان الاختبار" value={title} onChange={(e) => setTitle(e.target.value)} />
        <Textarea placeholder="وصف" value={description} onChange={(e) => setDescription(e.target.value)} />
        <Select value={subjectId} onChange={(e: any) => setSubjectId(e.target.value)}>
          <option value="">بدون مادة</option>
          {subjects.map((s: any) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </Select>

        {questions.map((q, i) => (
          <div key={q.id} className="rounded-xl border border-navy-700 p-3 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">سؤال {i + 1}</span>
              {questions.length > 1 && (
                <button onClick={() => removeQuestion(i)} className="text-red-400 text-xs hover:underline">حذف</button>
              )}
            </div>
            <Input placeholder="نص السؤال" value={q.text} onChange={(e) => updateQuestion(i, { text: e.target.value })} />
            {q.options.map((o: string, j: number) => (
              <div key={j} className="flex items-center gap-2">
                <input
                  type="radio"
                  name={`correct_${q.id}`}
                  checked={q.correctIndex === j}
                  onChange={() => updateQuestion(i, { correctIndex: j })}
                  className="accent-electric-500"
                />
                <Input
                  placeholder={`خيار ${j + 1}`}
                  value={o}
                  onChange={(e) => updateQuestion(i, { options: q.options.map((x: string, k: number) => (k === j ? e.target.value : x)) })}
                />
              </div>
            ))}
          </div>
        ))}

        <Button onClick={addQuestion} variant="outline" className="w-full">+ سؤال جديد</Button>
        <div className="flex gap-2 pt-2">
          <Button onClick={submit} className="flex-1">{t('save')}</Button>
          <Button onClick={onClose} variant="ghost">{t('cancel')}</Button>
        </div>
      </div>
    </Modal>
  );
}
