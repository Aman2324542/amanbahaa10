'use client';
import { useState } from 'react';
import { Plus, Trash2, CheckCircle2, Circle } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useI18n } from '@/context/I18nContext';
import { store } from '@/lib/store';
import { Button, Card, Input, Select, Textarea, Modal, Badge, EmptyState, useToast } from '@/components/ui';
import { fmtDate, isOverdue, cn } from '@/lib/utils';
import type { Task } from '@/lib/types';

const TYPE_LABEL: Record<string, string> = {
  homework: 'واجب', study: 'مذاكرة', exam: 'اختبار', project: 'مشروع',
};
const PRIORITY_LABEL: Record<string, string> = {
  low: 'منخفضة', medium: 'متوسطة', high: 'عالية',
};

export default function TasksPage() {
  const { user } = useAuth();
  const { t, locale } = useI18n();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState<'all' | 'pending' | 'in_progress' | 'completed'>('all');
  const [, force] = useState(0);
  const refresh = () => force((n) => n + 1);

  if (!user) return null;
  const userId = user.id;
  const tasks = store.tasks.list(userId);
  const subjects = store.subjects.list(userId);
  const filtered = filter === 'all' ? tasks : tasks.filter((x) => x.status === filter);

  function addTask(data: Omit<Task, 'id' | 'userId' | 'createdAt'>) {
    store.tasks.add(userId, { ...data, createdAt: new Date().toISOString() });
    toast.show(t('success'));
    setOpen(false);
    refresh();
  }

  function toggleStatus(task: Task) {
    if (task.status === 'completed') {
      store.tasks.update(userId, task.id, { status: 'pending', completedAt: undefined });
    } else {
      store.tasks.update(userId, task.id, { status: 'completed', completedAt: new Date().toISOString() });
      store.addPoints(userId, 10);
      toast.show('+10 points');
    }
    refresh();
  }

  function del(id: string) {
    store.tasks.remove(userId, id);
    toast.show(t('success'));
    refresh();
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">{t('tasks')}</h1>
        <Button onClick={() => setOpen(true)}>
          <Plus size={18} /> {t('tasks.add')}
        </Button>
      </div>

      <div className="flex gap-2 overflow-x-auto">
        {(['all', 'pending', 'in_progress', 'completed'] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={cn(
              'rounded-xl px-4 py-1.5 text-sm font-medium transition-all',
              filter === f ? 'bg-electric-500 text-white' : 'bg-navy-800 text-slate-400 hover:bg-navy-700'
            )}
          >
            {f === 'all' ? 'الكل' : f === 'pending' ? 'معلّقة' : f === 'in_progress' ? 'جارية' : 'مكتملة'}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<CheckCircle2 size={40} />}
          title={t('tasks.empty')}
          action={<Button onClick={() => setOpen(true)}><Plus size={16} /> {t('tasks.add')}</Button>}
        />
      ) : (
        <div className="space-y-2">
          {filtered.map((task) => {
            const subject = subjects.find((s) => s.id === task.subjectId);
            return (
              <Card key={task.id} className="flex items-start gap-3">
                <button onClick={() => toggleStatus(task)} className="mt-1">
                  {task.status === 'completed'
                    ? <CheckCircle2 size={20} className="text-emerald-500" />
                    : <Circle size={20} className="text-slate-500" />}
                </button>
                <div className="min-w-0 flex-1">
                  <p className={cn('font-medium', task.status === 'completed' && 'line-through text-slate-500')}>
                    {task.title}
                  </p>
                  {task.description && <p className="mt-1 text-sm text-slate-400">{task.description}</p>}
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {subject && (
                      <Badge color="purple">
                        <span style={{ color: subject.color }}>●</span> {subject.name}
                      </Badge>
                    )}
                    <Badge color={task.priority === 'high' ? 'red' : task.priority === 'medium' ? 'yellow' : 'gray'}>
                      {PRIORITY_LABEL[task.priority]}
                    </Badge>
                    <Badge color="blue">{TYPE_LABEL[task.type]}</Badge>
                    {task.dueDate && (
                      <Badge color={isOverdue(task.dueDate) && task.status !== 'completed' ? 'red' : 'gray'}>
                        {fmtDate(task.dueDate, locale)}
                      </Badge>
                    )}
                  </div>
                </div>
                <button
                  onClick={() => del(task.id)}
                  className="rounded-lg p-2 text-slate-500 hover:bg-red-500/10 hover:text-red-400"
                >
                  <Trash2 size={16} />
                </button>
              </Card>
            );
          })}
        </div>
      )}

      <TaskModal open={open} onClose={() => setOpen(false)} subjects={subjects} onSubmit={addTask} />
    </div>
  );
}

function TaskModal({ open, onClose, subjects, onSubmit }: any) {
  const { t } = useI18n();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState<Task['type']>('homework');
  const [priority, setPriority] = useState<Task['priority']>('medium');
  const [subjectId, setSubjectId] = useState('');
  const [dueDate, setDueDate] = useState('');

  function submit() {
    if (!title.trim()) return;
    onSubmit({
      title: title.trim(), description: description.trim(),
      type, priority, status: 'pending',
      subjectId: subjectId || undefined,
      dueDate: dueDate ? new Date(dueDate).toISOString() : undefined,
    });
    setTitle(''); setDescription(''); setDueDate(''); setSubjectId('');
  }

  return (
    <Modal open={open} onClose={onClose} title={t('tasks.add')}>
      <div className="space-y-3">
        <Input placeholder={t('tasks.title')} value={title} onChange={(e) => setTitle(e.target.value)} />
        <Textarea placeholder={t('tasks.desc')} value={description} onChange={(e) => setDescription(e.target.value)} />
        <div className="grid grid-cols-2 gap-3">
          <Select value={type} onChange={(e: any) => setType(e.target.value)}>
            <option value="homework">واجب</option>
            <option value="study">مذاكرة</option>
            <option value="exam">اختبار</option>
            <option value="project">مشروع</option>
          </Select>
          <Select value={priority} onChange={(e: any) => setPriority(e.target.value)}>
            <option value="low">منخفضة</option>
            <option value="medium">متوسطة</option>
            <option value="high">عالية</option>
          </Select>
        </div>
        <Select value={subjectId} onChange={(e: any) => setSubjectId(e.target.value)}>
          <option value="">بدون مادة</option>
          {subjects.map((s: any) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </Select>
        <Input type="datetime-local" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
        <div className="flex gap-2 pt-2">
          <Button onClick={submit} className="flex-1">{t('save')}</Button>
          <Button onClick={onClose} variant="ghost">{t('cancel')}</Button>
        </div>
      </div>
    </Modal>
  );
}
