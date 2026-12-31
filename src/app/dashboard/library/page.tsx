'use client';
import { useState } from 'react';
import { Plus, Star, Trash2, Search, ExternalLink } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useI18n } from '@/context/I18nContext';
import { store } from '@/lib/store';
import { Button, Card, Input, Select, Textarea, Modal, Badge, EmptyState, useToast } from '@/components/ui';
import { cn } from '@/lib/utils';

export default function LibraryPage() {
  const { user } = useAuth();
  const { t } = useI18n();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<string>('all');
  const [, force] = useState(0);
  const refresh = () => force((n) => n + 1);
  if (!user) return null;
  const userId = user.id;

  const resources = store.resources.list(userId);
  const subjects = store.subjects.list(userId);

  const filtered = resources.filter((r) => {
    if (filter === 'fav' && !r.favorite) return false;
    if (filter !== 'all' && filter !== 'fav' && r.subjectId !== filter) return false;
    if (search && !r.title.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  function add(data: any) {
    store.resources.add(userId, { ...data, createdAt: new Date().toISOString() });
    toast.show(t('success'));
    setOpen(false);
    refresh();
  }

  function toggleFav(id: string, current: boolean) {
    store.resources.update(userId, id, { favorite: !current });
    refresh();
  }

  function del(id: string) {
    store.resources.remove(userId, id);
    toast.show(t('success'));
    refresh();
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{t('library')}</h1>
        <Button onClick={() => setOpen(true)}><Plus size={18} /> {t('library.add')}</Button>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <Input placeholder={t('search')} value={search} onChange={(e) => setSearch(e.target.value)} className="pr-9" />
        </div>
        <Select value={filter} onChange={(e: any) => setFilter(e.target.value)} className="sm:w-48">
          <option value="all">الكل</option>
          <option value="fav">{t('library.favorites')}</option>
          {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </Select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState title={t('library.empty')} action={<Button onClick={() => setOpen(true)}><Plus size={16} /> {t('library.add')}</Button>} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((r) => {
            const subject = subjects.find((s) => s.id === r.subjectId);
            return (
              <Card key={r.id} className="group">
                <div className="mb-3 flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="truncate font-bold">{r.title}</h3>
                    {subject && <p className="text-xs" style={{ color: subject.color }}>{subject.name}</p>}
                  </div>
                  <button onClick={() => toggleFav(r.id, r.favorite)} className="shrink-0">
                    <Star size={18} className={cn(r.favorite ? 'fill-yellow-400 text-yellow-400' : 'text-slate-500')} />
                  </button>
                </div>
                {r.description && <p className="mb-3 text-sm text-slate-400 line-clamp-2">{r.description}</p>}
                <div className="mb-3 flex flex-wrap gap-1.5">
                  <Badge color="blue">{r.type}</Badge>
                  {r.stage && <Badge color="gray">{r.stage}</Badge>}
                </div>
                <div className="flex gap-2">
                  <a href={r.url} target="_blank" rel="noopener noreferrer" className="flex-1">
                    <Button variant="outline" size="sm" className="w-full">
                      <ExternalLink size={14} /> فتح
                    </Button>
                  </a>
                  <button onClick={() => del(r.id)} className="rounded-lg p-2 text-red-400 hover:bg-red-500/10">
                    <Trash2 size={16} />
                  </button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <ResourceModal open={open} onClose={() => setOpen(false)} subjects={subjects} onSubmit={add} />
    </div>
  );
}

function ResourceModal({ open, onClose, subjects, onSubmit }: any) {
  const { t } = useI18n();
  const [title, setTitle] = useState('');
  const [type, setType] = useState('link');
  const [url, setUrl] = useState('');
  const [description, setDescription] = useState('');
  const [stage, setStage] = useState('');
  const [subjectId, setSubjectId] = useState('');

  function submit() {
    if (!title.trim() || !url.trim()) return;
    onSubmit({
      title: title.trim(), type, url: url.trim(),
      description: description.trim(), stage,
      subjectId: subjectId || undefined, favorite: false,
    });
    setTitle(''); setUrl(''); setDescription(''); setStage('');
  }

  return (
    <Modal open={open} onClose={onClose} title={t('library.add')}>
      <div className="space-y-3">
        <Input placeholder="العنوان" value={title} onChange={(e) => setTitle(e.target.value)} />
        <Select value={type} onChange={(e: any) => setType(e.target.value)}>
          <option value="link">رابط</option>
          <option value="file">ملف</option>
          <option value="video">فيديو</option>
        </Select>
        <Input placeholder="https://..." value={url} onChange={(e) => setUrl(e.target.value)} />
        <Textarea placeholder="الوصف" value={description} onChange={(e) => setDescription(e.target.value)} />
        <div className="grid grid-cols-2 gap-3">
          <Input placeholder="المرحلة" value={stage} onChange={(e) => setStage(e.target.value)} />
          <Select value={subjectId} onChange={(e: any) => setSubjectId(e.target.value)}>
            <option value="">بدون مادة</option>
            {subjects.map((s: any) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </Select>
        </div>
        <div className="flex gap-2 pt-2">
          <Button onClick={submit} className="flex-1">{t('save')}</Button>
          <Button onClick={onClose} variant="ghost">{t('cancel')}</Button>
        </div>
      </div>
    </Modal>
  );
}
