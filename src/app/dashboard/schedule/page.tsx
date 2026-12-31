'use client';
import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useI18n } from '@/context/I18nContext';
import { store } from '@/lib/store';
import { Button, Card, Input, Select, Modal, useToast, EmptyState } from '@/components/ui';
import { DAY_NAMES_AR, DAY_NAMES_EN, cn } from '@/lib/utils';

export default function SchedulePage() {
  const { user } = useAuth();
  const { t, locale } = useI18n();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [, force] = useState(0);
  const refresh = () => force((n) => n + 1);
  if (!user) return null;
  const userId = user.id;

  const slots = store.scheduleSlots.list(userId);
  const subjects = store.subjects.list(userId);
  const dayNames = locale === 'ar' ? DAY_NAMES_AR : DAY_NAMES_EN;

  function add(data: any) {
    store.scheduleSlots.add(userId, { ...data, createdAt: new Date().toISOString() });
    toast.show(t('success'));
    setOpen(false);
    refresh();
  }

  function del(id: string) {
    store.scheduleSlots.remove(userId, id);
    refresh();
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{t('schedule')}</h1>
        <Button onClick={() => setOpen(true)}><Plus size={18} /> {t('schedule.add')}</Button>
      </div>

      {slots.length === 0 ? (
        <EmptyState title={t('schedule.empty')} action={<Button onClick={() => setOpen(true)}><Plus size={16} /> {t('schedule.add')}</Button>} />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {dayNames.map((day, idx) => {
            const daySlots = slots.filter((s) => s.dayOfWeek === idx).sort((a, b) => a.startTime.localeCompare(b.startTime));
            return (
              <Card key={idx}>
                <h3 className="mb-3 font-bold">{day}</h3>
                {daySlots.length === 0 ? (
                  <p className="text-sm text-slate-500">—</p>
                ) : (
                  <ul className="space-y-2">
                    {daySlots.map((s) => {
                      const subject = subjects.find((x) => x.id === s.subjectId);
                      return (
                        <li key={s.id} className="group flex items-center gap-2 rounded-lg bg-navy-800/60 p-2.5">
                          <span
                            className="h-8 w-1 rounded-full"
                            style={{ background: subject?.color || '#3b82f6' }}
                          />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium">{subject?.name || s.note || '—'}</p>
                            <p className="text-xs text-slate-400">{s.startTime} – {s.endTime}</p>
                          </div>
                          <button onClick={() => del(s.id)} className="opacity-0 group-hover:opacity-100 rounded p-1 text-red-400 hover:bg-red-500/10">
                            <Trash2 size={14} />
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </Card>
            );
          })}
        </div>
      )}

      <SlotModal open={open} onClose={() => setOpen(false)} subjects={subjects} onSubmit={add} dayNames={dayNames} />
    </div>
  );
}

function SlotModal({ open, onClose, subjects, onSubmit, dayNames }: any) {
  const { t } = useI18n();
  const [subjectId, setSubjectId] = useState('');
  const [dayOfWeek, setDayOfWeek] = useState(0);
  const [startTime, setStartTime] = useState('16:00');
  const [endTime, setEndTime] = useState('17:00');
  const [note, setNote] = useState('');

  function submit() {
    onSubmit({ subjectId: subjectId || undefined, dayOfWeek, startTime, endTime, note });
    setNote('');
  }

  return (
    <Modal open={open} onClose={onClose} title={t('schedule.add')}>
      <div className="space-y-3">
        <Select value={subjectId} onChange={(e: any) => setSubjectId(e.target.value)}>
          <option value="">بدون مادة</option>
          {subjects.map((s: any) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </Select>
        <Select value={dayOfWeek} onChange={(e: any) => setDayOfWeek(Number(e.target.value))}>
          {dayNames.map((d: string, i: number) => <option key={i} value={i}>{d}</option>)}
        </Select>
        <div className="grid grid-cols-2 gap-3">
          <Input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} />
          <Input type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} />
        </div>
        <Input placeholder="ملاحظة" value={note} onChange={(e) => setNote(e.target.value)} />
        <div className="flex gap-2 pt-2">
          <Button onClick={submit} className="flex-1">{t('save')}</Button>
          <Button onClick={onClose} variant="ghost">{t('cancel')}</Button>
        </div>
      </div>
    </Modal>
  );
}
