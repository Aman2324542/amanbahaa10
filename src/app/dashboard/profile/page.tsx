'use client';
import { useState, FormEvent } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useI18n } from '@/context/I18nContext';
import { store } from '@/lib/store';
import { Button, Card, Input, Select, Modal, Badge, useToast } from '@/components/ui';
import { SUBJECT_COLORS, cn } from '@/lib/utils';
import { useTheme } from '@/context/ThemeContext';

export default function ProfilePage() {
  const { user, refresh } = useAuth();
  const { t, locale, setLocale } = useI18n();
  const { theme, toggle } = useTheme();
  const toast = useToast();
  const [name, setName] = useState(user?.name || '');
  const [openSubject, setOpenSubject] = useState(false);
  const [, force] = useState(0);
  const reload = () => force((n) => n + 1);
  if (!user) return null;
  const userId = user.id;

  const subjects = store.subjects.list(userId);

  function saveProfile(e: FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    store.updateUser(userId, { name: name.trim() });
    refresh();
    toast.show(t('success'));
  }

  function delSubject(id: string) {
    store.subjects.remove(userId, id);
    reload();
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="text-2xl font-bold">{t('profile.title')}</h1>

      <Card>
        <h2 className="mb-4 font-bold">المعلومات الشخصية</h2>
        <form onSubmit={saveProfile} className="space-y-3">
          <div>
            <label className="mb-1.5 block text-sm font-medium">{t('name')}</label>
            <Input value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium">{t('email')}</label>
            <Input value={user.email} disabled />
          </div>
          <Button type="submit">{t('profile.save')}</Button>
        </form>
      </Card>

      <Card>
        <h2 className="mb-4 font-bold">التفضيلات</h2>
        <div className="space-y-3">
          <div className="flex items-center justify-between rounded-xl bg-navy-800/60 p-3">
            <span className="text-sm">{t('theme.dark')} / {t('theme.light')}</span>
            <Button size="sm" variant="outline" onClick={toggle}>
              {theme === 'dark' ? t('theme.light') : t('theme.dark')}
            </Button>
          </div>
          <div className="flex items-center justify-between rounded-xl bg-navy-800/60 p-3">
            <span className="text-sm">اللغة</span>
            <div className="flex gap-2">
              <Button size="sm" variant={locale === 'ar' ? 'primary' : 'outline'} onClick={() => setLocale('ar')}>العربية</Button>
              <Button size="sm" variant={locale === 'en' ? 'primary' : 'outline'} onClick={() => setLocale('en')}>English</Button>
            </div>
          </div>
        </div>
      </Card>

      <Card>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-bold">{t('subjects.title')}</h2>
          <Button size="sm" onClick={() => setOpenSubject(true)}><Plus size={16} /> {t('subjects.add')}</Button>
        </div>
        {subjects.length === 0 ? (
          <p className="text-sm text-slate-400">{t('subjects.empty')}</p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {subjects.map((s) => (
              <div key={s.id} className="flex items-center gap-3 rounded-xl bg-navy-800/60 p-3">
                <span className="h-10 w-1.5 rounded-full" style={{ background: s.color }} />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{s.name}</p>
                  {s.teacher && <p className="text-xs text-slate-400">{s.teacher}</p>}
                </div>
                <button onClick={() => delSubject(s.id)} className="rounded-lg p-1.5 text-slate-500 hover:bg-red-500/10 hover:text-red-400">
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        )}
      </Card>

      <SubjectModal
        open={openSubject}
        onClose={() => setOpenSubject(false)}
        onCreated={() => { setOpenSubject(false); reload(); }}
      />
    </div>
  );
}

function SubjectModal({ open, onClose, onCreated }: any) {
  const { user } = useAuth();
  const { t } = useI18n();
  const toast = useToast();
  const [name, setName] = useState('');
  const [teacher, setTeacher] = useState('');
  const [color, setColor] = useState(SUBJECT_COLORS[0]);

  function submit() {
    if (!user || !name.trim()) return;
    store.subjects.add(user.id, {
      name: name.trim(), teacher: teacher.trim(),
      color, description: '', createdAt: new Date().toISOString(),
    });
    toast.show(t('success'));
    setName(''); setTeacher('');
    onCreated();
  }

  return (
    <Modal open={open} onClose={onClose} title={t('subjects.add')}>
      <div className="space-y-3">
        <Input placeholder="اسم المادة" value={name} onChange={(e) => setName(e.target.value)} />
        <Input placeholder="المدرّس (اختياري)" value={teacher} onChange={(e) => setTeacher(e.target.value)} />
        <div>
          <p className="mb-2 text-sm font-medium">اللون</p>
          <div className="flex flex-wrap gap-2">
            {SUBJECT_COLORS.map((c) => (
              <button
                key={c}
                onClick={() => setColor(c)}
                className={cn(
                  'h-8 w-8 rounded-full border-2 transition-all',
                  color === c ? 'border-white scale-110' : 'border-transparent'
                )}
                style={{ background: c }}
              />
            ))}
          </div>
        </div>
        <div className="flex gap-2 pt-2">
          <Button onClick={submit} className="flex-1">{t('save')}</Button>
          <Button onClick={onClose} variant="ghost">{t('cancel')}</Button>
        </div>
      </div>
    </Modal>
  );
}
